// ─── JUDGEMENT DATA ───────────────────────────────────────────────────────────

export const JUDGEMENT_STORAGE_KEY = "judgement-state";
export const JUDGEMENT_MAX_PLAYERS = 15;

export function buildJudgementRounds({ maxCards, direction, roundsAtOne }) {
  const r1 = Math.max(1, roundsAtOne || 1);
  let seq = [];
  if (direction === "down") {
    for (let c = maxCards; c > 1; c--) seq.push(c);
    for (let i = 0; i < r1; i++) seq.push(1);
  } else if (direction === "up") {
    for (let i = 0; i < r1; i++) seq.push(1);
    for (let c = 2; c <= maxCards; c++) seq.push(c);
  } else {
    // down-then-up (mountain)
    for (let c = maxCards; c > 1; c--) seq.push(c);
    for (let i = 0; i < r1; i++) seq.push(1);
    for (let c = 2; c <= maxCards; c++) seq.push(c);
  }
  return seq.map((cards, i) => ({ round: i + 1, cards }));
}

export const defaultJudgementState = () => ({
  phase: "setup",
  playerCount: 4,
  names: Array(JUDGEMENT_MAX_PLAYERS).fill("").map((_, i) => `Player ${i + 1}`),
  scores: Array(JUDGEMENT_MAX_PLAYERS).fill(null).map(() => []),
  currentRound: 0,
  bids: [],
  results: [],
  roundConfig: { maxCards: 9, direction: "down", roundsAtOne: 2 },
});
export function loadJudgementState() {
  try {
    const raw = localStorage.getItem(JUDGEMENT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : defaultJudgementState();
  } catch { return defaultJudgementState(); }
}

// The round in progress (typed bids, locked/unlocked, hit/bust taps) is saved
// separately so closing the app mid-round doesn't lose it.
export const JUDGEMENT_ROUND_KEY = "judgement-round";
export function loadJudgementRound(state) {
  const n = state.playerCount;
  const fresh = { bidInputs: Array(n).fill(""), hitInputs: Array(n).fill(null), subPhase: "bidding" };
  try {
    const r = JSON.parse(localStorage.getItem(JUDGEMENT_ROUND_KEY));
    if (!r || state.phase !== "playing" || r.round !== state.currentRound) return fresh;
    if (r.bidInputs?.length !== n || r.hitInputs?.length !== n) return fresh;
    // "results" is only valid if the locked bids were saved with the game
    const subPhase = r.subPhase === "results" && state.bids?.length === n ? "results" : "bidding";
    return { bidInputs: r.bidInputs, hitInputs: subPhase === "results" ? r.hitInputs : fresh.hitInputs, subPhase };
  } catch { return fresh; }
}

// Competition ranking on a list already sorted by total: tied players share a
// rank and the next rank skips (3-way tie for first → T1, T1, T1, then 4).
export function withTiedRanks(sorted) {
  return sorted.map(p => ({
    ...p,
    rank: sorted.findIndex(q => q.total === p.total) + 1,
    tied: sorted.filter(q => q.total === p.total).length > 1,
  }));
}

export function calcJudgementScore(bid, tricks) {
  if (bid === 0) return tricks === 0 ? 5 : -5;
  return tricks === bid ? bid * 10 : -(bid * 10);
}

// `pip` names the SVG suit drawn by <Pip> / <MiniCard> in ui.jsx.
export const JUDGEMENT_TRUMP_CYCLE = [
  { suit: "Spades",   symbol: "♠", pip: "spade" },
  { suit: "Hearts",   symbol: "♥", pip: "heart" },
  { suit: "Clubs",    symbol: "♣", pip: "club" },
  { suit: "Diamonds", symbol: "♦", pip: "diamond" },
  { suit: "No Trump", symbol: "∅", pip: "none" },
];

// ─── JUDGEMENT LIVE SCORES ────────────────────────────────────────────────────
// The scorer's phone POSTs signed snapshots to our own relay (Cloudflare Worker
// `uno-clock-relay`, see /relay); viewers open /?live=<id>&k=<key> and receive updates
// over a WebSocket. The relay keeps the newest snapshot for 24h and rejects anything
// not signed by the key in the link. Snapshots are capped at 4,096 bytes, and every
// one carries `ts` so viewers keep only the newest.

const LIVE_HOST = "uno-clock-relay.chordia8.workers.dev";
export const liveHttpUrl = (id, pub) => `https://${LIVE_HOST}/j/${id}?k=${pub}`;
export const liveSocketUrl = (id, pub) => `wss://${LIVE_HOST}/j/${id}?k=${pub}`;
export const LIVE_ID_PATTERN = /^jdg[a-z0-9]{12,32}$/;

export function makeLiveId() {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789"; // 32 chars: no modulo bias
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return "jdg" + Array.from(bytes, b => chars[b % chars.length]).join("");
}

// Signed snapshots: the scorer's phone keeps a private ECDSA key (saved in its own
// judgement-state, never published). The share link carries only the public key
// (`&k=`), and viewers drop any message that isn't signed by it. Knowing the link
// lets someone watch, but not post a fake scoreboard.
const ECDSA = { name: "ECDSA", namedCurve: "P-256" };
const SIGN = { name: "ECDSA", hash: "SHA-256" };

export async function makeLiveKey() {
  const pair = await crypto.subtle.generateKey(ECDSA, true, ["sign", "verify"]);
  return crypto.subtle.exportKey("jwk", pair.privateKey);
}
// Public key as a raw uncompressed point (0x04 || x || y), base64url: 87 characters.
export function livePublicKey(jwk) {
  const x = fromBase64Url(jwk.x), y = fromBase64Url(jwk.y);
  return toBase64Url(Uint8Array.from([4, ...x, ...y]));
}
export async function signLive(jwk, payload) {
  const key = await crypto.subtle.importKey("jwk", jwk, ECDSA, false, ["sign"]);
  const sig = await crypto.subtle.sign(SIGN, key, new TextEncoder().encode(JSON.stringify(payload)));
  return JSON.stringify({ ...payload, sig: toBase64Url(new Uint8Array(sig)) });
}
// Returns the payload when the signature checks out, else null.
export async function verifyLive(pub, message) {
  try {
    const { sig, ...payload } = message;
    if (typeof sig !== "string") return null;
    const key = await crypto.subtle.importKey("raw", fromBase64Url(pub), ECDSA, false, ["verify"]);
    const ok = await crypto.subtle.verify(SIGN, key, fromBase64Url(sig), new TextEncoder().encode(JSON.stringify(payload)));
    return ok ? payload : null;
  } catch { return null; }
}

export function liveLink(id, pub) {
  return `${window.location.origin}/?live=${id}&k=${pub}`;
}
export const LIVE_KEY_PATTERN = /^[A-Za-z0-9_-]{87}$/;
export const LIVE_KEY_FROM_URL = (() => {
  try {
    const k = new URLSearchParams(window.location.search).get("k");
    return k && LIVE_KEY_PATTERN.test(k) ? k : null;
  } catch { return null; }
})();

export function packLiveState(state, subPhase) {
  const n = state.playerCount;
  const packed = {
    v: 1,
    phase: state.phase,
    sub: subPhase,
    round: state.currentRound,
    cfg: state.roundConfig || { maxCards: 9, direction: "down", roundsAtOne: 2 },
    names: state.names.slice(0, n),
    scores: state.phase === "setup" ? [] : state.scores.slice(0, n),
    bids: state.phase === "playing" && subPhase === "results" ? state.bids : [],
  };
  // Stay under the relay's 4 KB message cap: very long games fall back to totals only.
  if (new TextEncoder().encode(JSON.stringify(packed)).length > 3600) { // leaves room for ts and the signature
    packed.scores = packed.scores.map(arr => [arr.reduce((a, b) => a + b, 0)]);
    packed.totalsOnly = true;
  }
  return packed;
}

export const LIVE_ID_FROM_URL = (() => {
  try {
    const id = new URLSearchParams(window.location.search).get("live");
    return id && LIVE_ID_PATTERN.test(id) ? id : null;
  } catch { return null; }
})();

// ─── JUDGEMENT REPLAYS & PAST GAMES ───────────────────────────────────────────
// A finished game is small (names + per-round scores), so a replay link carries
// the whole game after `#replay=` (deflate + base64url; the # part never reaches
// a server). Bids and hit/bust are recovered from the scores: bid 0 scores ±5,
// bid N scores ±10N, positive = hit. Finished games also go to a "Past games"
// list on this phone (localStorage `judgement-history`, newest first, max 50).

export const JUDGEMENT_HISTORY_KEY = "judgement-history";

export function judgementBidFromScore(sc) {
  return Math.abs(sc) === 5 ? 0 : Math.abs(sc) / 10;
}

export function loadPastGames() {
  try {
    const list = JSON.parse(localStorage.getItem(JUDGEMENT_HISTORY_KEY));
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}
export function savePastGame(game) {
  const list = loadPastGames().filter(g => g.id !== game.id);
  list.unshift(game);
  localStorage.setItem(JUDGEMENT_HISTORY_KEY, JSON.stringify(list.slice(0, 50)));
}
export function deletePastGame(id) {
  localStorage.setItem(JUDGEMENT_HISTORY_KEY, JSON.stringify(loadPastGames().filter(g => g.id !== id)));
}
export function makeGameId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function toBase64Url(bytes) {
  let bin = "";
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function fromBase64Url(text) {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}

// "z" + deflated, or "j" + plain JSON where CompressionStream is unavailable.
export async function encodeReplay(game) {
  const json = JSON.stringify({ v: 1, id: game.id ?? null, t: game.t ?? null, cfg: game.cfg, n: game.names, s: game.scores });
  const bytes = new TextEncoder().encode(json);
  if (typeof CompressionStream === "function") {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    return "z" + toBase64Url(new Uint8Array(await new Response(stream).arrayBuffer()));
  }
  return "j" + toBase64Url(bytes);
}
export async function decodeReplay(code) {
  const bytes = fromBase64Url(code.slice(1));
  let json;
  if (code[0] === "z") {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    json = await new Response(stream).text();
  } else if (code[0] === "j") {
    json = new TextDecoder().decode(bytes);
  } else {
    throw new Error("Unknown replay format");
  }
  const d = JSON.parse(json);
  const ok = d && d.v === 1 && Array.isArray(d.n) && Array.isArray(d.s) && d.n.length === d.s.length
    && d.n.length >= 1 && d.n.length <= JUDGEMENT_MAX_PLAYERS && d.n.every(x => typeof x === "string")
    && d.s.every(arr => Array.isArray(arr) && arr.length <= 40 && arr.length === d.s[0].length && arr.every(Number.isFinite));
  if (!ok) throw new Error("Not a valid replay");
  return {
    id: typeof d.id === "string" && d.id.length <= 40 ? d.id : null,
    t: typeof d.t === "number" ? d.t : null,
    cfg: d.cfg || null, names: d.n, scores: d.s,
  };
}

export const REPLAY_CODE_FROM_URL = (() => {
  try {
    const h = window.location.hash;
    return h.startsWith("#replay=") && h.length > 9 ? h.slice(8) : null;
  } catch { return null; }
})();

// Every replay code in a pasted blob of text (one link, or a whole note of
// them), without repeats. Used to add games to Past games from inside the
// Home Screen app, which iOS keeps separate from Safari.
export function replayCodesIn(text) {
  const codes = [...String(text || "").matchAll(/#replay=([zj][A-Za-z0-9_-]{8,})/g)].map(m => m[1]);
  return [...new Set(codes)];
}

// A decoded replay as a Past games entry. Older links may carry no id, so one
// is made from the game itself (same game → same id → no duplicates).
export function pastGameFromReplay(game) {
  return { ...game, id: game.id || `link-${game.t ?? ""}-${game.names.join("|")}` };
}
