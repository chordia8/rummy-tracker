// Uno clock relay: one Durable Object per table, WebSocket in, broadcast out.
// It keeps only the newest table state (a few hundred bytes) so phones that
// join or reconnect get it immediately. Nothing is logged or shared across tables.
import { DurableObject } from "cloudflare:workers";

const ID = /^uno[a-z0-9]{12,32}$/;
const MAX_BYTES = 4096;

// Same ordering the app uses: highest n, then ts, then by.
const newer = (a, b) => !b || (a.n !== b.n ? a.n > b.n : a.ts !== b.ts ? a.ts > b.ts : String(a.by) > String(b.by));

export class Table extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // Answered by the runtime without waking the object, so keepalives are free.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  async fetch() {
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    const latest = await this.ctx.storage.get("state");
    if (latest) pair[1].send(latest);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  async webSocketMessage(ws, message) {
    if (typeof message !== "string" || message.length > MAX_BYTES) return;
    let next;
    try { next = JSON.parse(message); } catch { return; }
    if (!next || next.v !== 1 || !Number.isFinite(next.n) || !Number.isFinite(next.ts)) return;
    const cur = await this.ctx.storage.get("state");
    if (cur && !newer(next, JSON.parse(cur))) return;
    await this.ctx.storage.put("state", message);
    for (const peer of this.ctx.getWebSockets()) if (peer !== ws) { try { peer.send(message); } catch { /* closing */ } }
  }

  webSocketClose(ws, code) { try { ws.close(code === 1005 ? 1000 : code); } catch { /* already closed */ } }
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
