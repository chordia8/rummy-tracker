// Uno clock relay: one Durable Object per table, WebSocket in, broadcast out.
// It keeps only the newest table state (a few hundred bytes) so phones that
// join or reconnect get it immediately. Nothing is logged or shared across tables.
//
// Besides table states it knows which phones are connected: a phone says who it is
// ({t:"who", cid, seat}) and everyone is sent {t:"presence", on:[[cid, seat], ...]}
// whenever that list changes. Phones whose socket has gone quiet for 30s drop off it.
//
// Tables expire: 24h after the last activity the state is replaced by a tiny "ended"
// tombstone, so an old link says the game has ended instead of reviving it. Tables made
// before expiry existed are judged by the timestamp inside their last state.
import { DurableObject } from "cloudflare:workers";

const ID = /^uno[a-z0-9]{12,32}$/;
const MAX_BYTES = 4096;
const DAY_MS = 24 * 60 * 60 * 1000;
const QUIET = 30 * 1000; // no ping or message for this long = not connected
const SWEEP = 15 * 1000;

// Same ordering the app uses: highest n, then ts, then by.
const newer = (a, b) => !b || (a.n !== b.n ? a.n > b.n : a.ts !== b.ts ? a.ts > b.ts : String(a.by) > String(b.by));

const tombstone = host => JSON.stringify({
  v: 1, n: Number.MAX_SAFE_INTEGER, ts: Date.now(), by: "relay", phase: "ended", host: host || "",
  names: ["", ""], out: [false, false], used: [0, 0], cur: 0, dir: 1, paused: false, over: null, bank: 0, inc: 0, turns: 0, first: 0,
});

export class Table extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // Answered by the runtime without waking the object, so keepalives are free.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    this.sent = ""; // the presence list last broadcast
    this.day = Number(env.EXPIRE_MS) || DAY_MS; // EXPIRE_MS only for local tests
  }

  // Replace an expired table with the tombstone (and stop all timers).
  async expireIfOld() {
    const raw = await this.ctx.storage.get("state");
    if (!raw) return null;
    const cur = JSON.parse(raw);
    if (cur.phase === "ended") return raw;
    const last = (await this.ctx.storage.get("last")) ?? cur.ts ?? 0;
    if (Date.now() - last <= this.day) return raw;
    const dead = tombstone(cur.host);
    await this.ctx.storage.deleteAll();
    await this.ctx.storage.put("state", dead);
    for (const peer of this.ctx.getWebSockets()) { try { peer.send(dead); } catch { /* closing */ } }
    return dead;
  }

  async fetch() {
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({ t: Date.now() });
    const latest = await this.expireIfOld();
    if (latest) pair[1].send(latest);
    await this.schedule();
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  // Phones connected right now that have said who they are.
  live(except) {
    const now = Date.now();
    const on = [];
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except) continue;
      const a = ws.deserializeAttachment();
      if (!a?.cid) continue;
      const heard = Math.max(a.t || 0, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() || 0);
      if (now - heard <= QUIET) on.push([a.cid, a.seat]);
    }
    return on.sort((x, y) => (x[0] < y[0] ? -1 : 1));
  }

  broadcastPresence(except) {
    const msg = JSON.stringify({ t: "presence", on: this.live(except) });
    if (msg === this.sent) return;
    this.sent = msg;
    for (const peer of this.ctx.getWebSockets()) if (peer !== except) { try { peer.send(msg); } catch { /* closing */ } }
  }

  // While anyone is connected, sweep every 15s for phones that went quiet; once the
  // room is empty, wake once the table would have expired.
  async schedule() {
    const open = this.ctx.getWebSockets().length > 0;
    if (open) { await this.ctx.storage.setAlarm(Date.now() + SWEEP); return; }
    const raw = await this.ctx.storage.get("state");
    if (!raw || JSON.parse(raw).phase === "ended") return;
    const last = (await this.ctx.storage.get("last")) ?? JSON.parse(raw).ts ?? Date.now();
    await this.ctx.storage.setAlarm(Math.max(last + this.day + 1000, Date.now() + 60 * 1000));
  }

  async alarm() {
    await this.expireIfOld();
    this.broadcastPresence();
    await this.schedule();
  }

  async webSocketMessage(ws, message) {
    if (typeof message !== "string" || message.length > MAX_BYTES) return;
    let next;
    try { next = JSON.parse(message); } catch { return; }
    if (next && next.t === "who") {
      if (typeof next.cid !== "string" || next.cid.length > 24) return;
      ws.serializeAttachment({ cid: next.cid, seat: Number.isInteger(next.seat) ? next.seat : -1, t: Date.now() });
      this.broadcastPresence();
      await this.schedule();
      return;
    }
    if (!next || next.v !== 1 || !Number.isFinite(next.n) || !Number.isFinite(next.ts)) return;
    const raw = await this.ctx.storage.get("state");
    const cur = raw ? JSON.parse(raw) : null;
    if (cur && (cur.phase === "ended" || !newer(next, cur))) return; // an ended table never reopens
    await this.ctx.storage.put("state", message);
    if (next.phase === "ended") await this.ctx.storage.delete("last"); // closed for good
    else await this.ctx.storage.put("last", Date.now());
    for (const peer of this.ctx.getWebSockets()) if (peer !== ws) { try { peer.send(message); } catch { /* closing */ } }
  }

  async webSocketClose(ws, code) {
    try { ws.close(code === 1005 ? 1000 : code); } catch { /* already closed */ }
    this.broadcastPresence(ws);
    await this.schedule();
  }

  async webSocketError(ws) {
    this.broadcastPresence(ws);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/t\/([a-z0-9]+)$/);
    if (!m || !ID.test(m[1])) return new Response("Uno clock relay", { status: 404 });
    if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
    return env.TABLE.get(env.TABLE.idFromName(m[1])).fetch(request);
  },
};
