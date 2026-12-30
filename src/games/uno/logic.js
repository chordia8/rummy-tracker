// ─── UNO NO MERCY TURN CLOCK ──────────────────────────────────────────────────
// Every phone at the table shows the same state. The state is tiny (names, who is
// out, whose turn, direction, time used), so each tap publishes the whole thing
// to a random ntfy.sh topic and every phone listens over SSE (same free relay as
// Judgement Live; no account, no backend). Writes are ordered by (n, ts, by): the
// highest wins, so two taps at the same instant settle on one state everywhere.
// Time is never compared between phones: each phone times the running turn from
// the moment it received the state, and whoever acts credits the elapsed time.

export const UNO_RELAY = "https://ntfy.sh";
// Our own relay (Cloudflare Worker, see /relay). Empty = use the public ntfy.sh relay.
export const UNO_WS = "wss://uno-clock-relay.chordia8.workers.dev";
export const UNO_ID_PATTERN = /^uno[a-z0-9]{12,32}$/;
export const UNO_STORAGE_KEY = "uno-clock-state";
export const UNO_MAX_PLAYERS = 10;

export const UNO_ID_FROM_URL = (() => {
  try {
    const id = new URLSearchParams(window.location.search).get("clock");
    return id && UNO_ID_PATTERN.test(id) ? id : null;
  } catch { return null; }
})();

export function makeUnoId() {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return "uno" + Array.from(bytes, b => chars[b % chars.length]).join("");
}
export const unoLink = id => `${window.location.origin}/?clock=${id}`;
export const makeClientId = () => Math.random().toString(36).slice(2, 8);

export function newUnoTable({ names, first = 0, bankMin = 0, incSec = 0, host = "" }) {
  return {
    v: 1, n: 1, ts: Date.now(), by: host, phase: "lobby", lobby: {}, host,
    names, out: names.map(() => false), used: names.map(() => 0),
    cur: first, dir: 1, paused: false, over: null,
    bank: bankMin * 60000, // 0 = count up, else each player's time bank
    inc: bankMin > 0 ? incSec * 1000 : 0, // added back to the bank each time a turn ends
    turns: 0, first,
  };
}

export function isValidUnoState(s) {
  return !!s && s.v === 1 && Number.isFinite(s.n) && Array.isArray(s.names) && s.names.length >= 2 && s.names.length <= UNO_MAX_PLAYERS
    && s.names.every(x => typeof x === "string") && Array.isArray(s.out) && s.out.length === s.names.length
    && Array.isArray(s.used) && s.used.length === s.names.length && s.used.every(Number.isFinite)
    && Number.isInteger(s.cur) && s.cur >= 0 && s.cur < s.names.length && (s.dir === 1 || s.dir === -1);
}

// Is `a` newer than `b`?
export function isNewer(a, b) {
  if (!b) return true;
  if (a.n !== b.n) return a.n > b.n;
  if (a.ts !== b.ts) return a.ts > b.ts;
  return String(a.by) > String(b.by);
}

// ─── LOBBY ────────────────────────────────────────────────────────────────────
// Before play, each phone owns exactly one entry in `lobby` (keyed by its saved
// client id): { s: seat or null, c: when the seat was claimed, r: ready, t: last
// change }. Lobby states are merged entry by entry (newest t per phone), never
// replaced, so two people picking a name or tapping Ready at the same moment
// can't erase each other. Starting the game bumps `n`, which beats any lobby write.

export const isLobby = s => s?.phase === "lobby";
export const isEnded = s => s?.phase === "ended";

export function lobbyEntry(s, cid, patch) {
  const now = Date.now();
  const prev = s.lobby?.[cid] || { s: null, c: 0, r: 0, t: 0 };
  const e = { ...prev, ...patch, t: Math.max(now, prev.t + 1) };
  if ("s" in patch && patch.s !== prev.s) { e.c = now; e.r = 0; }
  if (e.s == null) e.r = 0;
  return { ...s, lobby: { ...s.lobby, [cid]: e }, ts: now, by: cid };
}

const validEntry = (e, n) => e && typeof e === "object" && Number.isFinite(e.t) && Number.isFinite(e.c)
  && (e.s === null || (Number.isInteger(e.s) && e.s >= 0 && e.s < n));
export function mergeLobby(a, b) {
  const lobby = { ...a.lobby };
  for (const [k, e] of Object.entries(b.lobby || {})) {
    if (validEntry(e, a.names.length) && (!lobby[k] || e.t > lobby[k].t)) lobby[k] = { s: e.s, c: e.c, r: e.r ? 1 : 0, t: e.t };
  }
  return { ...a, lobby };
}
export const sameLobby = (a, b) => JSON.stringify(a.lobby || {}) === JSON.stringify(b.lobby || {});

// Who sits where: the earliest claim on a seat wins, a later claimant has to choose again.
export function lobbySeats(s) {
  const owner = {}, seatOf = {};
  const claims = Object.entries(s.lobby || {}).filter(([, e]) => Number.isInteger(e.s) && e.s >= 0 && e.s < s.names.length)
    .sort((x, y) => x[1].c - y[1].c || (x[0] < y[0] ? -1 : 1));
  for (const [cid, e] of claims) if (!(e.s in owner)) { owner[e.s] = cid; seatOf[cid] = e.s; }
  return { owner, seatOf };
}

export const activeCount = s => s.out.filter(o => !o).length;

// Next seat `steps` active players away from `from` in the current direction.
function stepFrom(s, from, steps, dir = s.dir) {
  const n = s.names.length;
  let i = from;
  for (let k = 0; k < steps; k++) {
    do { i = (i + dir + n) % n; } while (s.out[i] && activeCount(s) > 0);
  }
  return i;
}
export const nextUp = s => stepFrom(s, s.cur, 1);

// Every action credits the running player's elapsed time first, then changes the table.
function commit(s, el, patch, by) {
  const used = s.used.slice();
  if (!s.paused && !s.over) used[s.cur] += Math.max(0, Math.round(el));
  const next = { ...s, ...patch, used, n: s.n + 1, ts: Date.now(), by };
  if (!next.over && activeCount(next) === 1) next.over = next.out.findIndex(o => !o);
  return next;
}

// Increment: finishing a turn gives that player's bank a few seconds back.
const withInc = (s, next) => {
  if (!s.inc || s.paused || s.over != null) return next;
  const used = next.used.slice();
  used[s.cur] -= s.inc;
  return { ...next, used };
};

export const unoActions = {
  // Done: next player in the direction of play.
  pass: (s, el, by) => withInc(s, commit(s, el, { cur: stepFrom(s, s.cur, 1), turns: s.turns + 1 }, by)),
  // Reverse: flip direction. With two players left it acts as a skip (same player again).
  reverse: (s, el, by) => {
    const dir = -s.dir;
    const cur = activeCount(s) === 2 ? s.cur : stepFrom(s, s.cur, 1, dir);
    return withInc(s, commit(s, el, { dir, cur, turns: s.turns + 1 }, by));
  },
  // Skip: the next player loses their turn.
  skip: (s, el, by) => withInc(s, commit(s, el, { cur: stepFrom(s, s.cur, 2), turns: s.turns + 1 }, by)),
  // Skip everyone: it comes straight back to you.
  again: (s, el, by) => withInc(s, commit(s, el, { turns: s.turns + 1 }, by)),
  // Hand any seat the turn (fixes mistakes, or after someone draws out of order).
  setTurn: (s, el, by, i) => commit(s, el, { cur: i }, by),
  // Mercy rule: 25 cards and you are out. If it was their turn, play moves on.
  knockOut: (s, el, by, i) => {
    const out = s.out.slice(); out[i] = true;
    const mid = { ...s, out };
    return commit(s, el, { out, cur: i === s.cur ? stepFrom(mid, s.cur, 1) : s.cur }, by);
  },
  backIn: (s, el, by, i) => {
    const out = s.out.slice(); out[i] = false;
    return commit(s, el, { out, over: null }, by);
  },
  // Someone emptied their hand.
  win: (s, el, by, i) => commit(s, el, { over: i }, by),
  // Host starts play from the lobby.
  start: (s, el, by) => ({ ...s, phase: "play", n: s.n + 1, ts: Date.now(), by }),
  pause: (s, el, by) => commit(s, el, { paused: !s.paused }, by),
  // Host ends the table for everyone. The final state carries no names and the highest n
  // there can be, so nothing a late or reconnecting phone sends can outrank it.
  end: (s, el, by) => ({
    v: 1, n: Number.MAX_SAFE_INTEGER, ts: Date.now(), by, phase: "ended", host: s.host,
    names: ["", ""], out: [false, false], used: [0, 0], cur: 0, dir: 1, paused: false, over: null, bank: 0, inc: 0, turns: 0, first: 0,
  }),
  // Same table, new game.
  rematch: (s, el, by) => {
    const first = (s.first + 1) % s.names.length;
    return { ...s, out: s.names.map(() => false), used: s.names.map(() => 0), cur: first, first, dir: 1, paused: false, over: null, turns: 0, n: s.n + 1, ts: Date.now(), by };
  },
};

export const formatClock = ms => {
  const neg = ms < 0;
  const total = Math.floor(Math.abs(ms) / 1000);
  const m = Math.floor(total / 60), sec = total % 60;
  return `${neg ? "−" : ""}${m}:${String(sec).padStart(2, "0")}`;
};

// ─── SAVED TABLE (this phone) ─────────────────────────────────────────────────
// { id, me: seat index or null, state: last state seen }. Opening a /?clock=<id>
// link adopts that table, then cleans the address bar so a reload resumes it.

export function loadUnoSaved() {
  try {
    const s = JSON.parse(localStorage.getItem(UNO_STORAGE_KEY));
    return s && typeof s.id === "string" && UNO_ID_PATTERN.test(s.id) ? s : null;
  } catch { return null; }
}
export function writeUnoSaved(patch) {
  try { localStorage.setItem(UNO_STORAGE_KEY, JSON.stringify({ ...loadUnoSaved(), ...patch })); } catch { /* storage full or blocked */ }
}
export function clearUnoSaved() {
  try { localStorage.removeItem(UNO_STORAGE_KEY); } catch { /* ignore */ }
}

if (UNO_ID_FROM_URL) {
  if (loadUnoSaved()?.id !== UNO_ID_FROM_URL) {
    try { localStorage.setItem(UNO_STORAGE_KEY, JSON.stringify({ id: UNO_ID_FROM_URL, me: null, state: null })); } catch { /* ignore */ }
  }
  try { window.history.replaceState(null, "", "/"); } catch { /* ignore */ }
}
