import { useState, useEffect, useRef, useCallback } from "react";
import { display, num, inputStyle, RADIUS } from "../../theme";
import { Screen, Content, TopBar, ActionRow, Button, Group, Row, SectionTitle, Sheet, SheetTitle, ConfirmSheet, Segmented, NumberPicker, Dot, Icon } from "../../ui";
import { PlayerSetup } from "../shared";
import {
  UNO_RELAY, UNO_WS, UNO_MAX_PLAYERS, makeUnoId, unoLink, makeClientId, isEnded, newUnoTable, isValidUnoState, isNewer,
  unoActions, nextUp, formatClock, loadUnoSaved, writeUnoSaved, clearUnoSaved,
  isLobby, lobbyEntry, mergeLobby, sameLobby, lobbySeats,
} from "./logic";

// ─── UNO NO MERCY TURN CLOCK ──────────────────────────────────────────────────
// A chess clock for the table: everyone opens the same link, taps their name,
// and taps Done when their turn is over. See logic.js for how phones stay in sync.

// ── Sound: a two-tone chime when the turn lands on you (iOS needs a tap first) ──
let audioCtx = null;
function unlockAudio() {
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch { /* audio unavailable */ }
}
function chime() {
  try {
    unlockAudio();
    [660, 990].forEach((freq, i) => {
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.type = "sine"; osc.frequency.value = freq;
      const at = audioCtx.currentTime + i * 0.16;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.35, at + 0.02);
      gain.gain.linearRampToValueAtTime(0, at + 0.22);
      osc.start(at); osc.stop(at + 0.25);
    });
  } catch { /* audio unavailable */ }
}

// ── Shared table state: listen, publish, keep the newest ──
function useUnoTable(id, hostState) {
  const [state, setState] = useState(() => {
    if (hostState) return hostState;
    const saved = loadUnoSaved();
    return saved?.id === id && isValidUnoState(saved.state) ? saved.state : null;
  });
  const stateRef = useRef(state);
  const turnStartRef = useRef(Date.now());
  const [turnAt, setTurnAt] = useState(() => turnStartRef.current);
  // This phone's id at this table, kept so a reload is still the same player.
  const [cid] = useState(() => { const c = loadUnoSaved()?.cid || makeClientId(); writeUnoSaved({ cid: c }); return c; });
  const by = useRef(cid);
  const past = useRef([]);
  const wsRef = useRef(null);
  const [canUndo, setCanUndo] = useState(false);
  const [presence, setPresence] = useState(null); // [[cid, seat], ...] connected right now, from the relay; null = unknown
  const [seen, setSeen] = useState([]); // seats a phone has been seen on, so a dropped phone reads Offline, not open
  const seatRef = useRef(-1);
  const [conn, setConn] = useState("connecting"); // connecting | live | lost
  const [sync, setSync] = useState("ok"); // ok | error
  const [problem, setProblem] = useState("");
  // The indicator only changes after a signal has been missing for a few seconds,
  // so a single dropped connection or failed request doesn't make it flicker.
  const net = useRef({ sseOpen: false, lastGood: 0, errSince: 0, err: "" });

  // Publish; if the network drops, keep retrying until a newer state supersedes this one.
  const post = useCallback(async s => {
    for (let tries = 0; ; tries++) {
      try {
        if (UNO_WS) {
          if (wsRef.current?.readyState !== 1) throw new Error("not connected to the table");
          wsRef.current.send(JSON.stringify(s));
        } else {
          const res = await fetch(`${UNO_RELAY}/${id}`, { method: "POST", body: JSON.stringify(s) });
          if (!res.ok) throw new Error(`relay answered ${res.status}`);
        }
        net.current.errSince = 0;
        return;
      } catch (e) {
        net.current.errSince ||= Date.now();
        net.current.err = e?.message || "request failed";
        await new Promise(r => setTimeout(r, Math.min((UNO_WS ? 700 : 2000) * 2 ** tries, 20000)));
        if (stateRef.current !== s) return;
      }
    }
  }, [id]);

  const show = useCallback(next => {
    stateRef.current = next;
    turnStartRef.current = Date.now();
    setTurnAt(turnStartRef.current);
    setState(next);
    writeUnoSaved({ id, state: next });
  }, [id]);

  const apply = useCallback(next => {
    if (!isValidUnoState(next)) return false;
    const cur = stateRef.current;
    // Lobby: merge entries instead of replacing, and pass on anything the sender hadn't seen.
    if (isLobby(cur) && isLobby(next) && next.n === cur.n) {
      const merged = mergeLobby(cur, next);
      if (sameLobby(merged, cur)) return false;
      if (sameLobby(merged, next)) { show(merged); return true; }
      const out = { ...merged, ts: Date.now(), by: by.current };
      show(out);
      post(out);
      return true;
    }
    if (!isNewer(next, cur)) return false;
    if (cur) { past.current.push(cur); if (past.current.length > 30) past.current.shift(); }
    setCanUndo(past.current.length > 0);
    show(next);
    return true;
  }, [show, post]);

  const lobbySet = useCallback(patch => {
    const cur = stateRef.current;
    if (!isLobby(cur)) return;
    const next = lobbyEntry(cur, cid, patch);
    show(next);
    post(next);
  }, [cid, show, post]);


  // ntfy.sh allows each IP (a whole table on one Wi-Fi shares one) a burst of 60
  // requests, refilling one every 5 seconds, so requests are spent sparingly:
  // the live stream carries everything, and polling is only a slow fallback while
  // the stream is down. Reconnects back off instead of retrying every few seconds.
  useEffect(() => {
    if (!UNO_WS) return;
    // Own relay: one WebSocket per phone. No request limits, so reconnect quickly;
    // a ping every 10s catches half-dead connections (phone slept, Wi-Fi switched).
    let ws = null, retry = null, beat = null, failures = 0, lastHeard = 0, dead = false;
    const connect = () => {
      clearTimeout(retry);
      ws?.close();
      const sock = new WebSocket(`${UNO_WS}/t/${id}`);
      ws = wsRef.current = sock;
      sock.onopen = () => {
        net.current.sseOpen = true; failures = 0; lastHeard = Date.now();
        sock.send(JSON.stringify({ t: "who", cid: by.current, seat: seatRef.current }));
        const mine = stateRef.current;
        if (mine && mine.by === by.current) sock.send(JSON.stringify(mine)); // in case the last tap never arrived
      };
      sock.onmessage = e => {
        lastHeard = Date.now();
        if (e.data === "pong") return;
        try {
          const msg = JSON.parse(e.data);
          if (msg?.t === "presence") { if (Array.isArray(msg.on)) { setPresence(msg.on); setSeen(prev => { const add = msg.on.map(p => p[1]).filter(sd => sd >= 0 && !prev.includes(sd)); return add.length ? [...prev, ...add] : prev; }); } return; }
          apply(msg);
        } catch { /* not a table state */ }
      };
      sock.onclose = () => {
        if (sock !== ws) return;
        net.current.sseOpen = false;
        if (!dead) retry = setTimeout(connect, Math.min(500 * 2 ** failures++, 8000) + Math.random() * 300);
      };
      sock.onerror = () => { net.current.err ||= "connection failed"; };
    };
    connect();
    beat = setInterval(() => {
      if (ws?.readyState === 1) {
        if (Date.now() - lastHeard > 25000) ws.close();
        else ws.send("ping");
      }
    }, 10000);
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (ws?.readyState !== 1 || Date.now() - lastHeard > 25000) { failures = 0; connect(); }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => { dead = true; clearTimeout(retry); clearInterval(beat); ws?.close(); document.removeEventListener("visibilitychange", onVisible); };
  }, [id, apply]);

  useEffect(() => {
    if (UNO_WS) return;
    let es = null, retry = null, failures = 0, dead = false;
    const handle = line => {
      try {
        const msg = JSON.parse(line);
        if (msg.event === "message") apply(JSON.parse(msg.message));
      } catch { /* not a table state */ }
    };
    const connect = () => {
      clearTimeout(retry);
      es?.close();
      es = new EventSource(`${UNO_RELAY}/${id}/sse?since=latest`);
      es.onopen = () => { net.current.sseOpen = true; failures = 0; };
      es.onerror = () => {
        net.current.sseOpen = false;
        es.close(); // reconnect ourselves, slower each time (3s, 6s ... 30s)
        if (!dead) retry = setTimeout(connect, Math.min(3000 * 2 ** failures++, 30000) + Math.random() * 1000);
      };
      es.onmessage = e => handle(e.data);
    };
    connect();
    const poll = async () => {
      try {
        const res = await fetch(`${UNO_RELAY}/${id}/json?poll=1&since=latest`);
        if (!res.ok) throw new Error(`relay answered ${res.status}`);
        net.current.lastGood = Date.now();
        (await res.text()).split("\n").forEach(line => line.trim() && handle(line));
      } catch (e) { net.current.err ||= e?.message || ""; }
    };
    let downFor = 0;
    const tick = setInterval(() => {
      downFor = net.current.sseOpen ? 0 : downFor + 1;
      if (downFor > 0 && downFor % 15 === 0 && document.visibilityState === "visible") poll(); // every 15s while the stream is down
    }, 1000);
    const onVisible = () => { if (document.visibilityState === "visible" && !net.current.sseOpen) { failures = 0; connect(); poll(); } };
    document.addEventListener("visibilitychange", onVisible);
    return () => { dead = true; clearTimeout(retry); es?.close(); clearInterval(tick); document.removeEventListener("visibilitychange", onVisible); };
  }, [id, apply]);

  // Connection light: only changes after a signal has been missing for a few seconds.
  useEffect(() => {
    const startedAt = Date.now();
    const tick = setInterval(() => {
      const n = net.current, at = Date.now();
      if (n.sseOpen) n.lastGood = at;
      setConn(c => (n.lastGood === 0 ? (at - startedAt > 8000 ? "lost" : c) : at - n.lastGood < 8000 ? "live" : "lost"));
      const bad = n.errSince > 0 && at - n.errSince > 5000;
      setSync(bad ? "error" : "ok");
      setProblem(bad ? n.err : "");
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => { if (hostState) post(hostState); }, [hostState, post]);

  const act = useCallback((name, ...args) => {
    const s = stateRef.current;
    if (!s) return;
    const el = s.paused ? 0 : Date.now() - turnStartRef.current;
    const next = unoActions[name](s, el, by.current, ...args);
    if (apply(next)) post(next);
  }, [apply, post]);

  const undo = useCallback(() => {
    const s = stateRef.current, prev = past.current.pop();
    if (!s || !prev || isEnded(s)) return;
    const next = { ...prev, n: s.n + 1, ts: Date.now(), by: by.current };
    if (apply(next)) { past.current.pop(); setCanUndo(past.current.length > 0); post(next); }
  }, [apply, post]);

  // Tell the relay which seat this phone is on, so everyone can see who is connected.
  const setSeat = useCallback(seat => {
    seatRef.current = seat;
    if (wsRef.current?.readyState === 1) wsRef.current.send(JSON.stringify({ t: "who", cid, seat }));
  }, [cid]);

  // Host ends the table: publish the final state and wait (briefly) until it is out.
  const endTable = useCallback(async () => {
    const s = stateRef.current;
    if (!s) return;
    const next = unoActions.end(s, 0, by.current);
    if (!apply(next)) return;
    await Promise.race([post(next), new Promise(r => setTimeout(r, 6000))]);
  }, [apply, post]);

  return { state, turnAt, conn, sync, problem, canUndo, act, undo, cid, lobbySet, endTable, presence, seen, setSeat };
}

// ── Screen ──

export function UnoClock({ t, onBack }) {
  const [saved, setSaved] = useState(loadUnoSaved);
  const [hostState, setHostState] = useState(null);
  const [cid] = useState(() => loadUnoSaved()?.cid || makeClientId());

  if (!saved) {
    return <UnoSetup t={t} onBack={onBack} host={cid} onStart={(table, me) => {
      const id = makeUnoId();
      writeUnoSaved({ id, me, cid, state: table });
      setHostState(table);
      setSaved({ id, me, cid, state: table });
    }} />;
  }
  return <UnoTable key={saved.id} t={t} id={saved.id} hostState={hostState} onBack={onBack}
    onLeave={() => { clearUnoSaved(); setHostState(null); setSaved(null); }} />;
}

// Minus, value, plus: one tidy row for a small range.
function Stepper({ t, value, min, max, onChange, label }) {
  const btn = (sign, disabled, next) => (
    <button type="button" className="press" aria-label={`${sign === "−" ? "Fewer" : "More"} (${label})`} disabled={disabled} onClick={() => onChange(next)} style={{
      width: 64, height: 56, border: "none", background: "transparent", color: disabled ? t.lineStrong : t.blue, fontSize: 30, fontWeight: 600,
      cursor: disabled ? "default" : "pointer", fontFamily: "inherit", padding: 0,
    }}>{sign}</button>
  );
  return (
    <div role="group" aria-label={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: t.card, border: `1px solid ${t.line}`, borderRadius: RADIUS.card }}>
      {btn("−", value <= min, value - 1)}
      <span aria-live="polite" style={{ ...display(34), ...num, color: t.ink }}>{value}</span>
      {btn("+", value >= max, value + 1)}
    </div>
  );
}

// The usual choices as chips, plus Custom for anything else.
function PickWithCustom({ t, values, value, onChange, label, unit, min, max }) {
  const [custom, setCustom] = useState(() => !values.includes(value));
  const [text, setText] = useState(String(value));
  const on = custom || !values.includes(value);
  const commit = raw => {
    const n = Math.min(max, Math.max(min, Number(raw) || min));
    setText(String(n));
    onChange(n);
  };
  return (
    <>
      <NumberPicker t={t} label={label} values={values} value={on ? null : value} onChange={v => { setCustom(false); onChange(v); }}
        extra={
          <button type="button" role="radio" aria-checked={on} className="press" onClick={() => { setCustom(true); setText(String(value)); }} style={{
            height: 52, padding: "0 14px", borderRadius: 7, cursor: "pointer", fontFamily: "inherit", fontSize: 15, fontWeight: 650,
            border: `1px solid ${on ? t.blue : t.lineStrong}`, background: on ? t.blue : t.card, color: on ? t.onBlue : t.ink,
          }}>Custom</button>
        } />
      {on && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
          <input type="search" inputMode="numeric" autoComplete="off" aria-label={`${label}, custom`} value={text}
            onChange={e => { const d = e.target.value.replace(/\D/g, "").slice(0, 3); setText(d); const n = Number(d); if (d && n >= min && n <= max) onChange(n); }}
            onBlur={() => commit(text)}
            style={{ ...inputStyle(t), width: 96, textAlign: "center", fontSize: 18 }} />
          <span style={{ fontSize: 14, color: t.muted }}>{unit}, {min} to {max}</span>
        </div>
      )}
    </>
  );
}

function UnoSetup({ t, onBack, onStart, host }) {
  const [count, setCount] = useState(4);
  const [names, setNames] = useState([]);
  const [mode, setMode] = useState("bank");
  const [bank, setBank] = useState(5);
  const [inc, setInc] = useState(0);
  const nameAt = i => (names[i] || "").trim() || `Player ${i + 1}`;
  const start = () => {
    const list = Array.from({ length: count }, (_, i) => nameAt(i));
    onStart(newUnoTable({ names: list, bankMin: mode === "bank" ? bank : 0, incSec: inc, host }), null);
  };
  return (
    <Screen t={t}>
      <TopBar t={t} onBack={onBack} title="Uno No Mercy" subtitle="Synced turn clock, one phone each" />
      <Content style={{ paddingBottom: 64 }}>
        <div style={{ fontSize: 15, color: t.body, lineHeight: 1.5, marginBottom: 4 }}>
          Enter the names in seating order, going the way play starts. You'll get a link to send around; everyone opens it, picks their name and taps Ready, then you start the game.
        </div>
        <SectionTitle t={t}>Clock</SectionTitle>
        <Segmented t={t} label="Clock style" value={mode} onChange={setMode}
          options={[{ value: "bank", label: "Time bank" }, { value: "up", label: "Count up" }]} />
        {mode === "bank" && (
          <div style={{ marginTop: 12, marginBottom: 20 }}>
            <div style={{ fontSize: 14, color: t.muted, marginBottom: 8 }}>Minutes each player starts with</div>
            <PickWithCustom t={t} label="Minutes per player" values={[2, 3, 5, 10, 15]} value={bank} onChange={setBank} unit="minutes" min={1} max={180} />
            <div style={{ fontSize: 14, color: t.muted, margin: "16px 0 8px" }}>Increment, seconds added back after each turn (0 for none)</div>
            <PickWithCustom t={t} label="Increment in seconds" values={[0, 3, 5, 10, 15]} value={inc} onChange={setInc} unit="seconds" min={0} max={120} />
          </div>
        )}
        <PlayerSetup t={t} counts={[]} playerCount={count} setPlayerCount={setCount}
          countPicker={<Stepper t={t} label="Number of players" value={count} min={2} max={UNO_MAX_PLAYERS} onChange={setCount} />}
          names={names} onNameChange={(i, v) => setNames(n => { const a = n.slice(); a[i] = v; return a; })}
          placeholder={i => `Player ${i + 1}`} onStart={start} startLabel="Create table" />
      </Content>
    </Screen>
  );
}

function UnoTable({ t, id, hostState, onBack, onLeave }) {
  const { state, turnAt, conn, sync, problem, canUndo, act, undo, cid, lobbySet, endTable, presence, seen: seenSeats, setSeat } = useUnoTable(id, hostState);
  // `meOverride`: undefined = follow the seat claimed in the lobby, null = not picked, number = picked in game.
  const [meOverride, setMeOverride] = useState(() => { const m = loadUnoSaved()?.me; return m === -1 ? null : Number.isInteger(m) ? m : undefined; });
  const lobbySeat = state ? lobbySeats(state).seatOf[cid] : undefined;
  const me = meOverride !== undefined ? meOverride : (lobbySeat ?? null);
  useEffect(() => { setSeat(me ?? -1); }, [me, setSeat]);
  const [now, setNow] = useState(() => Date.now());
  const [sheet, setSheet] = useState(() => (hostState && isLobby(hostState) ? "invite" : null)); // "invite" | { seat } | "end" | "leave"
  const [copied, setCopied] = useState(false);
  const setMe = i => { setMeOverride(i); writeUnoSaved({ me: i ?? -1 }); unlockAudio(); };

  const running = !!state && !state.paused && state.over == null;
  useEffect(() => {
    if (!running) return;
    const h = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(h);
  }, [running]);

  // Chime when the turn lands on me.
  const lastCur = useRef(null);
  useEffect(() => {
    if (!state) return;
    const was = lastCur.current;
    lastCur.current = state.cur;
    if (me != null && was != null && was !== state.cur && state.cur === me && state.over == null) {
      chime();
      navigator.vibrate?.([220, 90, 220]);
    }
  }, [state, me]);

  // Keep the screen awake during the game.
  useEffect(() => {
    let lock = null;
    const grab = async () => { try { lock = await navigator.wakeLock?.request("screen"); } catch { /* not allowed */ } };
    grab();
    const onVisible = () => { if (document.visibilityState === "visible") grab(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { document.removeEventListener("visibilitychange", onVisible); lock?.release?.().catch(() => {}); };
  }, []);
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  const live = {
    connecting: { dot: t.muted, label: "Connecting" },
    live: { dot: t.green, label: "Live" },
    lost: { dot: t.red, label: "Reconnecting" },
  }[conn];
  const link = unoLink(id);
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ }
  };

  const topBar = (subtitle, extra) => (
    <TopBar t={t} onBack={onBack} title="Uno No Mercy" subtitle={subtitle}
      right={<span role="status" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 650, color: conn === "live" && sync !== "error" ? t.green : t.muted, padding: "0 4px", whiteSpace: "nowrap" }}>
        <Dot color={sync === "error" ? t.red : live.dot} />{sync === "error" ? "Offline" : live.label}
      </span>}>
      {extra}
      {sync === "error" && <div style={{ fontSize: 13, color: t.red, marginTop: 8 }}>Can't reach the relay{problem ? `: ${problem}` : ""}. Retrying.</div>}
    </TopBar>
  );

  const inviteSheet = sheet === "invite" && (
    <Sheet t={t} onClose={() => setSheet(null)} label="Invite players">
      <SheetTitle t={t} sub="Send this link to everyone at the table. They open it, tap their name, and the clock is theirs.">Invite players</SheetTitle>
      <div style={{ ...inputStyle(t), height: "auto", padding: "10px 12px", fontSize: 14, wordBreak: "break-all", userSelect: "all", marginBottom: 12 }}>{link}</div>
      <div style={{ display: "flex", gap: 10 }}>
        <Button t={t} onClick={copy} icon="copy" style={{ flex: 1 }}>{copied ? "Copied" : "Copy link"}</Button>
        {typeof navigator.share === "function" && (
          <Button t={t} variant="primary" icon="share" style={{ flex: 1 }}
            onClick={() => navigator.share({ title: "Uno No Mercy clock", url: link }).catch(() => {})}>Share</Button>
        )}
      </div>
    </Sheet>
  );

  if (!state) {
    return (
      <Screen t={t}>
        {topBar("Joining the table…")}
        <Content>
          <div style={{ fontSize: 16, color: t.muted, lineHeight: 1.5 }}>
            Waiting for the table to answer. If this takes more than a few seconds, ask whoever started it to open the clock once so it republishes.
          </div>
          <Button t={t} variant="danger" onClick={onLeave} style={{ width: "100%", marginTop: 24 }}>Leave this table</Button>
        </Content>
      </Screen>
    );
  }

  if (isEnded(state)) {
    return (
      <Screen t={t}>
        {topBar("Game ended")}
        <Content>
          <div style={{ ...display(30), color: t.ink }}>This game has ended</div>
          <div style={{ fontSize: 16, color: t.muted, lineHeight: 1.5, marginTop: 8 }}>
            {state.host === cid ? "You ended it for everyone." : "The host ended it."} Its link no longer works. Start a new table from the Uno page.
          </div>
          <Button t={t} variant="primary" onClick={onLeave} style={{ width: "100%", marginTop: 24, height: 52 }}>Done</Button>
        </Content>
      </Screen>
    );
  }

  const isHost = state.host === cid;
  const finish = async () => { setSheet(null); await endTable(); onLeave(); };

  if (isLobby(state)) {
    const { owner, seatOf } = lobbySeats(state);
    const mySeat = seatOf[cid];
    const myEntry = state.lobby?.[cid];
    const readyCount = state.names.filter((_, i) => owner[i] && state.lobby[owner[i]]?.r).length;
    const allReady = readyCount === state.names.length;
    const taken = Object.keys(owner).length;
    return (
      <Screen t={t}>
        {topBar(`Lobby, ${readyCount} of ${state.names.length} ready`,
          <ActionRow>
            <Button t={t} size="sm" icon="share" onClick={() => setSheet("invite")} style={{ flex: 1 }}>Invite</Button>
            <Button t={t} size="sm" variant="danger" icon="x" onClick={() => setSheet(isHost ? "end" : "leave")} style={{ flex: 1 }}>{isHost ? "End game" : "Leave"}</Button>
          </ActionRow>)}
        <div data-noswipe>
        <Content>
          <SectionTitle t={t} style={{ marginTop: 4 }}>{mySeat == null ? "Pick your name" : "You are " + state.names[mySeat]}</SectionTitle>
          {myEntry?.s != null && mySeat == null && (
            <div style={{ fontSize: 14, color: t.red, marginBottom: 8 }}>Someone took that name first. Pick another.</div>
          )}
          <Group t={t}>
            {state.names.map((n, i) => {
              const who = owner[i];
              const mineRow = who === cid;
              const ready = !!(who && state.lobby[who]?.r);
              return (
                <Row key={i} onClick={who && !mineRow ? undefined : () => lobbySet({ s: mineRow ? null : i })} style={{ minHeight: 60, opacity: who && !mineRow ? 0.7 : 1, background: mineRow ? t.blueSoft : undefined }}>
                  <div style={{ flex: 1, minWidth: 0, fontSize: 17, fontWeight: 650, color: t.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n}</div>
                  <span style={{ fontSize: 14, fontWeight: 650, color: ready ? t.green : mineRow ? t.blue : t.muted }}>
                    {ready ? (mineRow ? "You, ready" : "Ready") : mineRow ? "You" : who ? "Joined" : "Open"}
                  </span>
                  {ready && <Icon name="check" size={18} style={{ color: t.green }} />}
                </Row>
              );
            })}
          </Group>
          <Button t={t} variant={myEntry?.r ? "secondary" : "primary"} disabled={mySeat == null} onClick={() => lobbySet({ r: myEntry?.r ? 0 : 1 })}
            style={{ width: "100%", height: 64, fontSize: 20, marginTop: 16 }}>
            {myEntry?.r ? "Ready, tap to undo" : "I'm ready"}
          </Button>
          {isHost ? (
            <>
              <Button t={t} variant={allReady ? "primary" : "secondary"} onClick={() => act("start")} style={{ width: "100%", height: 56, marginTop: 10 }}>
                {allReady ? "Start game" : "Start anyway"}
              </Button>
              <div style={{ fontSize: 13, color: t.muted, lineHeight: 1.45, marginTop: 10 }}>
                {allReady ? "Everyone is ready." : `${taken} of ${state.names.length} names taken, ${readyCount} ready.`} Anyone left out can still be played for from another phone, so you can start without them.
              </div>
            </>
          ) : (
            <div style={{ fontSize: 14, color: t.muted, lineHeight: 1.45, marginTop: 14 }}>
              {allReady ? "Everyone is ready. Waiting for the host to start." : "The host starts the game once everyone is ready."}
            </div>
          )}
        </Content>
        </div>
        {inviteSheet}
        {sheet === "end" && (
          <ConfirmSheet t={t} title="End this game?" body="It ends for everyone at the table, the invite link stops working, and you go back to the Uno page."
          confirmLabel="End game" onConfirm={finish} onCancel={() => setSheet(null)} />
        )}
        {sheet === "leave" && (
          <ConfirmSheet t={t} title="Leave this table?" body="This phone stops following the table. You can rejoin with the invite link."
            confirmLabel="Leave" onConfirm={onLeave} onCancel={() => setSheet(null)} />
        )}
      </Screen>
    );
  }

  const { names, out, cur, dir, over, bank, paused } = state;
  // The big clock is always this phone's player and moves only on their turn. In the list, the current player's row ticks too.
  const heroSeat = me ?? cur;
  // Per seat: on a connected phone, taken by a phone that dropped off, or open. Unknown (hidden) until the relay reports.
  const owners = lobbySeats(state).owner;
  const seatState = i => {
    if (conn !== "live" || presence == null) return null;
    if (i === me || presence.some(([, sd]) => sd === i)) return "on";
    return owners[i] || seenSeats.includes(i) ? "off" : "open";
  };
  const asClock = used => (bank > 0 ? bank - used : used);
  const usedNow = i => state.used[i] + (i === cur && running ? Math.max(0, now - turnAt) : 0);
  const heroTime = asClock(usedNow(heroSeat));
  const rowTime = i => asClock(usedNow(i));
  const clockColor = v => (bank > 0 && v < 0 ? t.red : t.ink);
  const mine = me != null && cur === me;
  const next = over == null ? nextUp(state) : null;
  const seat = typeof sheet === "object" && sheet ? sheet.seat : null;

  const subtitle = over != null ? "Game over" : paused ? "Paused" : `Turn ${state.turns + 1}, ${dir === 1 ? "clockwise" : "counter-clockwise"}`;

  return (
    <Screen t={t}>
      {topBar(subtitle,
        <ActionRow>
          <Button t={t} size="sm" icon="share" onClick={() => setSheet("invite")} style={{ flex: 1 }}>Invite</Button>
          <Button t={t} size="sm" icon="resume" onClick={undo} disabled={!canUndo} style={{ flex: 1 }}>Undo</Button>
          <Button t={t} size="sm" icon={paused ? "timer" : "pause"} onClick={() => act("pause")} disabled={over != null} style={{ flex: 1 }}>{paused ? "Resume" : "Pause"}</Button>
          <Button t={t} size="sm" variant="danger" icon="x" onClick={() => setSheet(isHost ? "end" : "leave")} style={{ flex: 1 }}>{isHost ? "End" : "Leave"}</Button>
        </ActionRow>)}
      <div data-noswipe>
      <Content style={{ paddingBottom: 64 }}>
        {me == null && (
          <>
            <SectionTitle t={t} style={{ marginTop: 4 }}>Which seat is yours?</SectionTitle>
            <Group t={t} style={{ marginBottom: 8 }}>
              {names.map((n, i) => (
                <Row key={i} onClick={() => setMe(i)} style={{ minHeight: 56 }}>
                  <span style={{ flex: 1, fontSize: 17, fontWeight: 650, color: t.ink }}>{n}</span>
                  <Icon name="chevron" size={18} style={{ color: t.muted }} />
                </Row>
              ))}
            </Group>
          </>
        )}

        {over != null ? (
          <div style={{ background: t.card, border: `1px solid ${t.line}`, borderRadius: RADIUS.card, padding: "24px 20px", marginTop: 8 }}>
            <div style={{ fontSize: 15, color: t.muted }}>Game over</div>
            <div style={{ ...display(48), color: t.green, marginTop: 4 }}>{names[over]} wins</div>
            <Button t={t} variant="primary" onClick={() => act("rematch")} style={{ width: "100%", marginTop: 18, height: 56, fontSize: 18 }}>Next game</Button>
          </div>
        ) : (
          <>
            <div style={{
              background: mine ? t.blueSoft : t.card, border: `1px solid ${mine ? t.blue : t.line}`, borderRadius: RADIUS.card,
              padding: "20px 20px 18px", marginTop: 8, opacity: paused ? 0.6 : 1,
            }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: mine ? t.blue : t.muted }}>
                {mine ? (paused ? "Paused, your turn" : "Your turn") : me == null ? (paused ? "Paused on" : "Now playing") : paused ? "Paused" : `${names[cur]} is playing`}
              </div>
              <div style={{ ...display(40), color: t.ink, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{names[heroSeat]}</div>
              <div style={{ ...display(104, 800), ...num, color: clockColor(heroTime), lineHeight: 1, marginTop: 6, opacity: heroSeat === cur ? 1 : 0.55 }}>{formatClock(heroTime)}</div>
              <div style={{ fontSize: 14, color: t.muted, marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
                <Icon name="chevron" size={16} style={{ transform: dir === 1 ? "none" : "rotate(180deg)" }} />
                Next up: {names[next]}
              </div>
            </div>

            <Button t={t} variant={mine || me == null ? "primary" : "secondary"} disabled={paused} onClick={() => act("pass")}
              style={{ width: "100%", height: 88, fontSize: 26, marginTop: 12, ...display(26) }}>
              {mine || me == null ? "Done" : `Done for ${names[cur]}`}
            </Button>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <Button t={t} onClick={() => act("reverse")} disabled={paused} style={{ flex: 1 }}>Reverse</Button>
              <Button t={t} onClick={() => act("skip")} disabled={paused} style={{ flex: 1 }}>Skip</Button>
              <Button t={t} onClick={() => act("again")} disabled={paused} style={{ flex: 1 }}>Skip all</Button>
            </div>
            <div style={{ fontSize: 13, color: t.muted, lineHeight: 1.45, marginTop: 10 }}>
              Tap the one that matches the card you played. Reverse flips the direction, Skip passes over the next player, Skip all brings it back to you.
            </div>
          </>
        )}

        <SectionTitle t={t} right={me != null && (
          <button type="button" className="press" onClick={() => setMe(null)} style={{ background: "none", border: "none", color: t.blue, fontSize: 14, fontWeight: 600, cursor: "pointer", padding: 0 }}>
            You are {names[me]}, change
          </button>)}>Players</SectionTitle>
        <Group t={t}>
          {names.map((n, i) => {
            const isOut = out[i];
            return (
              <Row key={i} onClick={() => setSheet({ seat: i })} style={{ minHeight: 60, opacity: isOut ? 0.55 : 1 }}>
                <span style={{ width: 10, display: "flex", justifyContent: "center" }}>
                  {i === cur && over == null && !isOut ? <Dot color={t.blue} size={10} /> : null}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 17, fontWeight: 650, color: t.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {n}{i === me ? <span style={{ color: t.muted, fontWeight: 500 }}>, you</span> : null}
                  </div>
                  <div style={{ fontSize: 13, color: i === over ? t.green : t.muted, marginTop: 1 }}>
                    {isOut ? "Knocked out" : i === over ? "Winner" : i === cur && over == null ? "Playing" : i === next ? "Up next" : "Waiting"}
                    {(() => {
                      const st = seatState(i);
                      if (!st) return null;
                      const label = { on: "Connected", off: "Offline", open: "No phone yet" }[st];
                      const color = { on: t.green, off: t.red, open: t.muted }[st];
                      return (
                        <span style={{ marginLeft: 12, display: "inline-flex", alignItems: "center", gap: 5, color }}>
                          {st === "open"
                            ? <span style={{ width: 8, height: 8, borderRadius: 4, border: `1.5px solid ${t.lineStrong}`, boxSizing: "border-box" }} />
                            : <Dot color={color} size={8} />}
                          {label}
                        </span>
                      );
                    })()}
                  </div>
                </div>
                <span style={{ ...display(26, 750), ...num, color: isOut ? t.muted : clockColor(rowTime(i)) }}>{formatClock(rowTime(i))}</span>
              </Row>
            );
          })}
        </Group>
        <div style={{ fontSize: 13, color: t.muted, lineHeight: 1.45, marginTop: 10 }}>
          {bank > 0 ? `Each clock counts down from the time bank${state.inc ? `, and ${state.inc / 1000} seconds come back after every turn` : ""}.` : "Each clock shows total thinking time so far."} Tap a name to hand them the turn, knock them out at 25 cards, or call the win.
        </div>
      </Content>
      </div>

      {inviteSheet}
      {seat != null && (
        <Sheet t={t} onClose={() => setSheet(null)} label={names[seat]}>
          <SheetTitle t={t} sub={out[seat] ? "Knocked out" : seat === cur ? "Their turn now" : null}>{names[seat]}</SheetTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {!out[seat] && seat !== cur && over == null && (
              <Button t={t} variant="primary" onClick={() => { act("setTurn", seat); setSheet(null); }}>Make it their turn</Button>
            )}
            {!out[seat] && over == null && (
              <Button t={t} variant="danger" onClick={() => { act("knockOut", seat); setSheet(null); }}>Knocked out at 25 cards</Button>
            )}
            {out[seat] && <Button t={t} variant="primary" onClick={() => { act("backIn", seat); setSheet(null); }}>Back in the game</Button>}
            {!out[seat] && over == null && <Button t={t} onClick={() => { act("win", seat); setSheet(null); }}>{names[seat]} won, hand is empty</Button>}
            <Button t={t} variant="quiet" onClick={() => setSheet(null)}>Close</Button>
          </div>
        </Sheet>
      )}
      {sheet === "end" && (
        <ConfirmSheet t={t} title="End this game?" body="It ends for everyone at the table, the invite link stops working, and you go back to the Uno page."
          confirmLabel="End game" onConfirm={finish} onCancel={() => setSheet(null)} />
      )}
      {sheet === "leave" && (
        <ConfirmSheet t={t} title="Leave this table?" body="This phone stops following the clock. The others keep playing, and you can rejoin with the invite link."
          confirmLabel="Leave" onConfirm={onLeave} onCancel={() => setSheet(null)} />
      )}
    </Screen>
  );
}
