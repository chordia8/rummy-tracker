import { useState, useEffect, useRef } from "react";
import { loadJudgementState, loadJudgementRound, buildJudgementRounds, defaultJudgementState, JUDGEMENT_STORAGE_KEY, JUDGEMENT_ROUND_KEY, LIVE_RELAY, packLiveState, makeLiveId, makeGameId, savePastGame, deletePastGame, calcJudgementScore, withTiedRanks, JUDGEMENT_TRUMP_CYCLE } from "./logic";
import { LiveShareModal, JudgementNamesModal, JudgementRankBadge, JudgementBidCount, JudgementScoreboard } from "./parts";
import { JudgementPositionChart } from "./PositionChart";
import { ReplayShareButton, JudgementReplay, JudgementPastGames } from "./Replay";

// ─── JUDGEMENT COMPONENT ──────────────────────────────────────────────────────

export function Judgement({ t, onBack }) {
  const [state, setState] = useState(loadJudgementState);
  const [showRules, setShowRules] = useState(false);
  const [showRestart, setShowRestart] = useState(false);
  const [savedRound] = useState(() => loadJudgementRound(state));
  const [bidInputs, setBidInputs] = useState(savedRound.bidInputs);
  const [hitInputs, setHitInputs] = useState(savedRound.hitInputs); // null | true | false per player
  const [subPhase, setSubPhase] = useState(savedRound.subPhase); // "bidding" | "results"
  const [showShare, setShowShare] = useState(false);
  const [showNames, setShowNames] = useState(false);
  const [replayGame, setReplayGame] = useState(null); // a Past game being viewed
  const [showEndEarly, setShowEndEarly] = useState(false);
  const [liveStatus, setLiveStatus] = useState("idle"); // idle | sending | ok | error
  const [liveRetry, setLiveRetry] = useState(0);

  const roundConfig = state.roundConfig || { maxCards: 9, direction: "down", roundsAtOne: 2 };
  const ROUNDS = buildJudgementRounds(roundConfig);

  useEffect(() => {
    localStorage.setItem(JUDGEMENT_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Publish a snapshot to live viewers whenever the scoreboard changes (debounced).
  const liveId = state.liveId;
  const livePayload = liveId ? JSON.stringify(packLiveState(state, subPhase)) : null;
  useEffect(() => {
    if (!liveId) return;
    let cancelled = false;
    let retryTimer;
    const sendTimer = setTimeout(async () => {
      setLiveStatus("sending");
      try {
        const body = JSON.stringify({ ...JSON.parse(livePayload), ts: Date.now() });
        const res = await fetch(`${LIVE_RELAY}/${liveId}`, { method: "POST", body });
        if (!res.ok) throw new Error(`relay ${res.status}`);
        if (!cancelled) setLiveStatus("ok");
      } catch {
        if (!cancelled) {
          setLiveStatus("error");
          retryTimer = setTimeout(() => setLiveRetry(r => r + 1), 5000);
        }
      }
    }, 600);
    return () => { cancelled = true; clearTimeout(sendTimer); clearTimeout(retryTimer); };
  }, [liveId, livePayload, liveRetry]);

  const openShare = () => {
    if (!state.liveId) setState(s => ({ ...s, liveId: makeLiveId() }));
    setShowShare(true);
  };
  const stopSharing = () => {
    setState(s => ({ ...s, liveId: null }));
    setLiveStatus("idle");
    setShowShare(false);
  };

  // Reset bid/hit inputs when the round actually changes. Skips the first render,
  // so a round restored from storage after reopening the app isn't wiped.
  const roundKey = `${state.phase}:${state.currentRound}`;
  const lastRoundKey = useRef(roundKey);
  useEffect(() => {
    if (lastRoundKey.current === roundKey) return;
    lastRoundKey.current = roundKey;
    if (state.phase === "playing") {
      setBidInputs(Array(state.playerCount).fill(""));
      setHitInputs(Array(state.playerCount).fill(null));
      setSubPhase("bidding");
    }
  }, [roundKey, state.phase, state.playerCount]);

  useEffect(() => {
    localStorage.setItem(JUDGEMENT_ROUND_KEY, JSON.stringify({ round: state.currentRound, bidInputs, hitInputs, subPhase }));
  }, [state.currentRound, bidInputs, hitInputs, subPhase]);

  const handleStart = () => {
    setState(s => ({
      ...s,
      phase: "playing",
      scores: Array(s.playerCount).fill(null).map(() => []),
      currentRound: 0,
      bids: [],
      results: [],
      gameId: makeGameId(),
      finishedAt: null,
    }));
  };

  const handleRestart = () => {
    const fresh = defaultJudgementState();
    fresh.playerCount = state.playerCount;
    fresh.names = state.names.slice(0, state.playerCount);
    fresh.roundConfig = state.roundConfig;
    fresh.liveId = state.liveId; // viewers keep the same link across games
    setState(fresh);
    setShowRestart(false);
  };

  const round = ROUNDS[state.currentRound];
  const tricks = round?.cards ?? 0;

  const handleSubmitBids = () => {
    const parsed = bidInputs.map(v => { const n = parseInt(v); return isNaN(n) ? 0 : n; });
    if (parsed.some(b => b < 0)) { alert("Bids cannot be negative."); return; }
    setState(s => ({ ...s, bids: parsed }));
    setSubPhase("results");
  };

  const handleSubmitResults = () => {
    if (hitInputs.some(v => v === null)) { alert("Please mark hit or bust for every player."); return; }
    const roundScores = state.bids.map((bid, i) => {
      const hit = hitInputs[i];
      return calcJudgementScore(bid, hit ? bid : (bid === 0 ? 1 : 0));
    });
    const newScores = state.scores.map((arr, i) => [...arr, roundScores[i]]);
    const isLast = state.currentRound === ROUNDS.length - 1;
    const gameId = state.gameId || makeGameId(); // games started before Past games existed get one now
    const finishedAt = isLast ? Date.now() : state.finishedAt ?? null;
    if (isLast) {
      savePastGame({ id: gameId, t: finishedAt, cfg: roundConfig, names: state.names.slice(0, state.playerCount), scores: newScores.slice(0, state.playerCount) });
    }
    setState(s => ({
      ...s,
      scores: newScores,
      currentRound: isLast ? s.currentRound : s.currentRound + 1,
      phase: isLast ? "finished" : "playing",
      bids: [],
      results: hitInputs,
      gameId,
      finishedAt,
    }));
    // Reset in the same render so the results card never shows with bids cleared (NaN flash)
    setSubPhase("bidding");
    setBidInputs(Array(state.playerCount).fill(""));
    setHitInputs(Array(state.playerCount).fill(null));
  };

  const totals = state.scores.map(arr => arr.reduce((a, b) => a + b, 0));
  const ranked = withTiedRanks(state.names.slice(0, state.playerCount)
    .map((name, i) => ({ name, i, total: totals[i] }))
    .sort((a, b) => b.total - a.total));

  const inputStyle = {
    width: "60px", padding: "8px 4px", textAlign: "center",
    background: t.rummyInputBg, border: `1px solid ${t.rummyTableBorder}`,
    borderRadius: "8px", color: t.text, fontSize: "16px", fontFamily: "inherit",
  };

  const headerStyle = {
    background: t.rummyHeader, padding: "0 0 0 0",
    position: "sticky", top: 0, zIndex: 30,
  };

  const liveButton = (
    <button onClick={openShare} style={{ background: state.liveId ? (liveStatus === "error" ? t.rummyDanger : "#2e7d5b") : "rgba(255,255,255,0.15)", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>📡 Live</button>
  );
  const shareModal = showShare && state.liveId && (
    <LiveShareModal t={t} id={state.liveId} status={liveStatus} onClose={() => setShowShare(false)} onStop={stopSharing} />
  );
  const namesModal = showNames && (
    <JudgementNamesModal t={t} names={state.names.slice(0, state.playerCount)} onClose={() => setShowNames(false)}
      onSave={draft => {
        setState(s => {
          const names = [...s.names];
          draft.forEach((v, i) => { names[i] = v.trim() || `Player ${i + 1}`; });
          return { ...s, names };
        });
        setShowNames(false);
      }} />
  );
  const playedRounds = state.scores[0]?.length || 0;
  const positionChart = state.phase !== "setup" && state.playerCount >= 2 && playedRounds >= 2 && (
    <>
      <div style={{ fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", margin: "24px 0 10px" }}>Position over time</div>
      <JudgementPositionChart t={t} names={state.names.slice(0, state.playerCount)} scores={state.scores.slice(0, state.playerCount)} totalRounds={state.phase === "finished" ? playedRounds : ROUNDS.length} />
    </>
  );

  // End early: final scores = rounds scored so far; the unscored round in
  // progress is dropped. Saved to Past Games like a normal finish. Resume puts
  // the game back at that round (same game id, so Past Games gets replaced).
  const endEarly = () => {
    const gameId = state.gameId || makeGameId();
    const finishedAt = Date.now();
    savePastGame({ id: gameId, t: finishedAt, cfg: roundConfig, names: state.names.slice(0, state.playerCount), scores: state.scores.slice(0, state.playerCount) });
    setState(s => ({ ...s, phase: "finished", bids: [], gameId, finishedAt, endedEarly: true }));
    setShowEndEarly(false);
  };
  const resumeGame = () => setState(s => ({ ...s, phase: "playing", endedEarly: false, finishedAt: null }));
  const endModal = showEndEarly && (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ background: t.rummyCard, borderRadius: "20px", padding: "28px 24px", maxWidth: "360px", width: "100%", textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
        <div style={{ fontSize: "32px", marginBottom: "12px" }}>🏁</div>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "8px" }}>End game now?</div>
        <div style={{ color: t.rummyMuted, fontSize: "14px", marginBottom: "24px", lineHeight: 1.45 }}>
          Final scores use the {playedRounds} round{playedRounds !== 1 ? "s" : ""} played. Round {state.currentRound + 1} hasn't been scored, so it won't count. You can resume from the final screen.
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={() => setShowEndEarly(false)} style={{ flex: 1, padding: "12px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", color: t.text, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>Cancel</button>
          <button onClick={endEarly} style={{ flex: 1, padding: "12px", background: t.rummyAccent, border: "none", borderRadius: "12px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>End game</button>
        </div>
      </div>
    </div>
  );

  // ── Past game replay ──
  if (replayGame) {
    return <JudgementReplay t={t} game={replayGame} onBack={() => setReplayGame(null)}
      onDelete={() => { deletePastGame(replayGame.id); setReplayGame(null); }} />;
  }

  // ── Setup screen ──
  if (state.phase === "setup") {
    return (
      <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "'Lora', Georgia, serif" }}>
        <div style={headerStyle}>
          <div style={{ padding: "20px 24px 20px", textAlign: "center", position: "relative" }}>
            <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
            <div style={{ fontSize: "36px", marginBottom: "4px" }}>🎴</div>
            <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "24px", fontWeight: 900, color: t.rummyHeaderText, margin: "0 0 4px" }}>Judgement</h1>
            <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "13px" }}>Trick-taking · Bid exactly right</div>
          </div>
        </div>
        <div style={{ padding: "28px 20px", maxWidth: "480px", margin: "0 auto" }}>

          {/* Round structure config */}
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "12px" }}>Max Cards in Hand</div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
            {[1,2,3,4,5,6,7,8,9,10,11,12,13].map(n => (
              <button key={n} onClick={() => setState(s => ({ ...s, roundConfig: { ...roundConfig, maxCards: n } }))}
                style={{ width: "40px", height: "40px", borderRadius: "50%", border: `2px solid ${roundConfig.maxCards === n ? t.rummyAccent : t.inputBorder}`, background: roundConfig.maxCards === n ? t.rummyAccent : t.inputBg, color: roundConfig.maxCards === n ? "#fff" : t.text, fontSize: "14px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                {n}
              </button>
            ))}
          </div>

          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "12px" }}>Direction</div>
          <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
            {[{ val: "down", label: "↓ Down only" }, { val: "up", label: "↑ Up only" }, { val: "mountain", label: "↓↑ Down then up" }].map(({ val, label }) => (
              <button key={val} onClick={() => setState(s => ({ ...s, roundConfig: { ...roundConfig, direction: val } }))}
                style={{ flex: 1, padding: "10px 6px", borderRadius: "10px", border: `2px solid ${roundConfig.direction === val ? t.rummyAccent : t.inputBorder}`, background: roundConfig.direction === val ? t.rummyAccent : t.inputBg, color: roundConfig.direction === val ? "#fff" : t.text, fontSize: "12px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", lineHeight: 1.3 }}>
                {label}
              </button>
            ))}
          </div>

          {roundConfig.maxCards > 1 && (
            <>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "12px" }}>Rounds at 1 Card</div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => setState(s => ({ ...s, roundConfig: { ...roundConfig, roundsAtOne: n } }))}
                    style={{ width: "40px", height: "40px", borderRadius: "50%", border: `2px solid ${roundConfig.roundsAtOne === n ? t.rummyAccent : t.inputBorder}`, background: roundConfig.roundsAtOne === n ? t.rummyAccent : t.inputBg, color: roundConfig.roundsAtOne === n ? "#fff" : t.text, fontSize: "14px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                    {n}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Round preview */}
          <div style={{ background: t.bgAlt, border: `1px solid ${t.inputBorder}`, borderRadius: "12px", padding: "12px 14px", marginBottom: "24px" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>Round Preview — {buildJudgementRounds(roundConfig).length} rounds</div>
            <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
              {buildJudgementRounds(roundConfig).map((r, i) => (
                <div key={i} style={{ width: "26px", height: "26px", borderRadius: "50%", background: t.rummyCard, border: `1px solid ${t.inputBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 700, color: t.rummyMuted }}>{r.cards}</div>
              ))}
            </div>
          </div>

          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "12px" }}>Number of Players</div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px" }}>
            {[2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(n => (
              <button key={n} onClick={() => setState(s => ({ ...s, playerCount: n }))}
                style={{ width: "40px", height: "40px", borderRadius: "50%", border: `2px solid ${state.playerCount === n ? t.rummyAccent : t.inputBorder}`, background: state.playerCount === n ? t.rummyAccent : t.inputBg, color: state.playerCount === n ? "#fff" : t.text, fontSize: "14px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                {n}
              </button>
            ))}
          </div>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "16px" }}>Player Names</div>
          {Array.from({ length: state.playerCount }, (_, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: t.rummyAccent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 700, color: "#fff", flexShrink: 0 }}>{i + 1}</div>
              <input
                value={state.names[i]}
                onChange={e => {
                  const names = [...state.names];
                  names[i] = e.target.value;
                  setState(s => ({ ...s, names }));
                }}
                placeholder={`Player ${i + 1}`}
                style={{ flex: 1, padding: "10px 14px", background: t.inputBg, border: `1px solid ${t.inputBorder}`, borderRadius: "10px", color: t.text, fontSize: "15px", fontFamily: "inherit" }}
              />
            </div>
          ))}
          <button onClick={handleStart} style={{ marginTop: "24px", width: "100%", padding: "14px", background: t.rummyAccent, border: "none", borderRadius: "12px", color: "#fff", fontSize: "16px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>
            Start Game →
          </button>
          <JudgementPastGames t={t} onOpen={setReplayGame} />
        </div>
      </div>
    );
  }

  // ── Finished screen ──
  if (state.phase === "finished") {
    return (
      <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "'Lora', Georgia, serif" }}>
        <div style={headerStyle}>
          <div style={{ padding: "20px 24px 20px", textAlign: "center", position: "relative" }}>
            <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
            <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "24px", fontWeight: 900, color: t.rummyHeaderText, margin: "0 0 4px" }}>Final Scores</h1>
            <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "13px" }}>
              {playedRounds < ROUNDS.length ? `Judgement · ended after ${playedRounds} of ${ROUNDS.length} rounds` : `Judgement · ${ROUNDS.length} rounds complete`}
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", paddingBottom: "16px", gap: "10px", flexWrap: "wrap", padding: "0 12px 16px" }}>
            {liveButton}
            <ReplayShareButton game={{ id: state.gameId ?? null, t: state.finishedAt ?? null, cfg: roundConfig, names: state.names.slice(0, state.playerCount), scores: state.scores.slice(0, state.playerCount) }} />
            {playedRounds < ROUNDS.length && (
              <button onClick={resumeGame} style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>↩ Resume</button>
            )}
            <button onClick={() => setShowRestart(true)} style={{ background: "#c0392b", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>🔄 New Game</button>
          </div>
        </div>
        <div style={{ padding: "24px 20px", maxWidth: "480px", margin: "0 auto" }}>
          {ranked.map(p => (
            <div key={p.i} style={{ display: "flex", alignItems: "center", gap: "14px", background: p.rank === 1 ? t.rummyCard : t.rummyBg, border: `2px solid ${p.rank === 1 ? t.rummyAccent : t.rummyCardBorder}`, borderRadius: "14px", padding: "16px 18px", marginBottom: "10px", boxShadow: p.rank === 1 ? t.cardShadow : "none" }}>
              <div style={{ width: "36px", textAlign: "center", flexShrink: 0 }}><JudgementRankBadge rank={p.rank} tied={p.tied} t={t} /></div>
              <div style={{ flex: 1, fontFamily: "'Playfair Display', Georgia, serif", fontSize: "17px", fontWeight: 700, color: t.text }}>{p.name}</div>
              <div style={{ fontSize: "20px", fontWeight: 800, color: p.total >= 0 ? t.rummyAccent : t.rummyDanger }}>{p.total > 0 ? `+${p.total}` : p.total}</div>
            </div>
          ))}
          <div style={{ textAlign: "center", fontSize: "12px", color: t.rummyMuted, margin: "4px 0 0" }}>Saved to Past Games on this phone · Share replay sends a link anyone can open</div>
          {positionChart}
        </div>
        {shareModal}
        {showRestart && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
            <div style={{ background: t.rummyCard, borderRadius: "20px", padding: "28px 24px", maxWidth: "360px", width: "100%", textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
              <div style={{ fontSize: "32px", marginBottom: "12px" }}>🔄</div>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "8px" }}>Start New Game?</div>
              <div style={{ color: t.rummyMuted, fontSize: "14px", marginBottom: "24px" }}>All scores will be cleared.</div>
              <div style={{ display: "flex", gap: "12px" }}>
                <button onClick={() => setShowRestart(false)} style={{ flex: 1, padding: "12px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", color: t.text, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>Cancel</button>
                <button onClick={handleRestart} style={{ flex: 1, padding: "12px", background: "#c0392b", border: "none", borderRadius: "12px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>Restart</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── Playing screen ──
  const TRUMP_CYCLE = JUDGEMENT_TRUMP_CYCLE;
  const getTrump = (roundIndex) => TRUMP_CYCLE[roundIndex % 5];
  const currentTrump = getTrump(state.currentRound);

  const totalRounds = ROUNDS.length;
  const JUDGEMENT_RULES = [
    { title: "Objective", text: "Predict exactly how many tricks you'll win each round. Score points only if you hit your bid exactly." },
    { title: "Round Structure", text: `The number of cards dealt per round is configured before the game starts. Each round, one player leads a trick; others must follow suit if able. Highest trump wins; if no trump played, highest card of the led suit wins.` },
    { title: "Bidding", text: "All players reveal their bid simultaneously (fist down, fingers up). There is no restriction on the total bids — they can equal the number of tricks available." },
    { title: "Trump", text: "Trump rotates on a fixed 5-round cycle: ♠ Spades → ♥ Hearts → ♣ Clubs → ♦ Diamonds → ∅ No Trump, then repeats. So rounds 1, 6, 11... are Spades; rounds 5, 10, 15... are No Trump." },
    { title: "Scoring", text: "Bid 0 and make 0 → +5. Bid 0 and miss → −5. Bid N (≥1) and hit exactly → +10×N. Bid N (≥1) and miss → −10×N. Only an exact hit scores — overbidding and underbidding both lose the same amount." },
  ];

  return (
    <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "'Lora', Georgia, serif", paddingBottom: "60px" }}>
      {/* Sticky header */}
      <div style={headerStyle}>
        <div style={{ padding: "16px 24px 12px", textAlign: "center", position: "relative" }}>
          <button onClick={onBack} style={{ position: "absolute", left: 16, top: 16, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 900, color: t.rummyHeaderText }}>Judgement</div>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "12px", marginTop: "2px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
            <span>Round {state.currentRound + 1} of {ROUNDS.length} · {tricks} card{tricks !== 1 ? "s" : ""} dealt</span>
            <span style={{ background: "rgba(255,255,255,0.15)", borderRadius: "20px", padding: "2px 10px", fontWeight: 700, fontSize: "13px", color: currentTrump.color, letterSpacing: "0.02em" }}>
              {currentTrump.symbol} {currentTrump.suit}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", paddingBottom: "14px", gap: "10px" }}>
          <button onClick={() => setShowRules(r => !r)} style={{ background: t.rummyAccent, border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>📖 Rules</button>
          {liveButton}
          <button onClick={() => setShowRestart(true)} style={{ background: "#c0392b", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>🔄 Restart</button>
        </div>
        {showRules && (
          <div style={{ background: t.rummyCard, borderTop: `1px solid ${t.rummyTableBorder}`, padding: "16px 20px" }}>
            {JUDGEMENT_RULES.map((rule, i) => (
              <div key={i} style={{ marginBottom: "10px" }}>
                <span style={{ fontWeight: 700, color: t.rummyAccent, fontSize: "13px" }}>{rule.title}: </span>
                <span style={{ color: t.rummyMuted, fontSize: "13px" }}>{rule.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ padding: "20px 16px", maxWidth: "540px", margin: "0 auto" }}>

        {/* Round progress pills */}
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "20px", justifyContent: "center" }}>
          {ROUNDS.map((r, i) => {
            const done = i < state.currentRound;
            const active = i === state.currentRound;
            return (
              <div key={i} style={{
                width: "28px", height: "28px", borderRadius: "50%",
                background: done ? t.rummyAccent : active ? t.rummyAccentLight : t.rummyCard,
                border: `2px solid ${active ? t.rummyAccent : done ? t.rummyAccent : t.rummyTableBorder}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "10px", fontWeight: 700,
                color: done || active ? (done ? "#fff" : t.accentDark) : t.rummyMuted,
              }}>{r.cards}</div>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
          {playedRounds >= 1 ? (
            <button onClick={() => setShowEndEarly(true)} style={{ background: "none", border: "none", color: t.rummyMuted, fontSize: "13px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", padding: "4px 2px" }}>🏁 End game early</button>
          ) : <span />}
          <button onClick={() => setShowNames(true)} style={{ background: "none", border: "none", color: t.rummyAccent, fontSize: "13px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", padding: "4px 2px" }}>✏️ Edit names</button>
        </div>

        {/* Bidding phase */}
        {subPhase === "bidding" && (
          <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", overflow: "hidden" }}>
            <div style={{ padding: "14px 16px", borderBottom: `1px solid ${t.rummyTableBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: t.text, fontSize: "16px" }}>Enter Bids</div>
              <div style={{ fontSize: "12px", color: t.rummyMuted, textAlign: "right" }}>
                <JudgementBidCount total={bidInputs.reduce((a, v) => { const n = parseInt(v); return a + (isNaN(n) ? 0 : n); }, 0)} tricks={tricks} t={t} />
              </div>
            </div>
            {state.names.slice(0, state.playerCount).map((name, i) => {
              return (
                <div key={i} style={{ padding: "12px 16px", borderTop: i === 0 ? "none" : `1px solid ${t.rummyTableBorder}`, display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: t.text, fontSize: "14px" }}>{name}</div>
                  </div>
                  <input
                    type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off"
                    value={bidInputs[i] ?? ""}
                    onChange={e => {
                      const vals = [...bidInputs];
                      vals[i] = e.target.value.replace(/\D/g, "");
                      setBidInputs(vals);
                    }}
                    style={inputStyle}
                  />
                </div>
              );
            })}
            <div style={{ padding: "14px 16px", display: "flex", gap: "10px" }}>
              <button onClick={() => {
                if (state.currentRound === 0) {
                  setState(s => ({ ...s, phase: "setup", bids: [] }));
                } else {
                  setState(s => ({ ...s, currentRound: s.currentRound - 1, bids: [], scores: s.scores.map(arr => arr.slice(0, s.currentRound - 1)) }));
                }
                setBidInputs(Array(state.playerCount).fill(""));
                setSubPhase("bidding");
              }} style={{ padding: "13px 16px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "10px", color: t.rummyMuted, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>
                ← Back
              </button>
              <button onClick={handleSubmitBids} style={{ flex: 1, padding: "13px", background: t.rummyAccent, border: "none", borderRadius: "10px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>
                Lock Bids →
              </button>
            </div>
          </div>
        )}

        {/* Results phase */}
        {subPhase === "results" && (
          <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", overflow: "hidden" }}>
            <div style={{ padding: "14px 16px", borderBottom: `1px solid ${t.rummyTableBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: t.text, fontSize: "16px" }}>Results</div>
              <div style={{ fontSize: "12px", color: t.rummyMuted, textAlign: "right" }}>
                <JudgementBidCount total={state.bids.reduce((a, b) => a + b, 0)} tricks={tricks} t={t} />
                <span style={{ margin: "0 4px", color: t.rummyTableBorder }}>·</span>
                <span>{hitInputs.filter(v => v !== null).length} / {state.playerCount} marked</span>
              </div>
            </div>
            {state.names.slice(0, state.playerCount).map((name, i) => {
              const bid = state.bids[i];
              const hit = hitInputs[i];
              const score = hit === null ? null : calcJudgementScore(bid, hit ? bid : (bid === 0 ? 1 : 0));
              return (
                <div key={i} style={{ padding: "12px 16px", borderTop: i === 0 ? "none" : `1px solid ${t.rummyTableBorder}`, display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: t.text, fontSize: "14px" }}>{name}</div>
                    <div style={{ fontSize: "12px", color: t.rummyMuted }}>Bid: {bid}{score !== null && <span style={{ marginLeft: 8, fontWeight: 700, color: score >= 0 ? t.rummyAccent : t.rummyDanger }}>{score > 0 ? `+${score}` : score}</span>}</div>
                  </div>
                  <button onClick={() => setHitInputs(prev => { const v = [...prev]; v[i] = prev[i] === true ? null : true; return v; })}
                    style={{ padding: "8px 14px", borderRadius: "20px", border: `2px solid ${hit === true ? t.successBorder : t.rummyTableBorder}`, background: hit === true ? t.successBg : t.rummyBg, color: hit === true ? t.successText : t.rummyMuted, fontWeight: 700, fontSize: "13px", cursor: "pointer", fontFamily: "inherit" }}>
                    ✓ Hit
                  </button>
                  <button onClick={() => setHitInputs(prev => { const v = [...prev]; v[i] = prev[i] === false ? null : false; return v; })}
                    style={{ padding: "8px 14px", borderRadius: "20px", border: `2px solid ${hit === false ? t.rummyDanger : t.rummyTableBorder}`, background: hit === false ? "#fde8e8" : t.rummyBg, color: hit === false ? t.rummyDanger : t.rummyMuted, fontWeight: 700, fontSize: "13px", cursor: "pointer", fontFamily: "inherit" }}>
                    ✗ Bust
                  </button>
                </div>
              );
            })}
            <div style={{ padding: "14px 16px", display: "flex", gap: "10px" }}>
              <button onClick={() => {
                setHitInputs(Array(state.playerCount).fill(null));
                setSubPhase("bidding");
              }} style={{ padding: "13px 16px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "10px", color: t.rummyMuted, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>
                ← Back
              </button>
              <button onClick={handleSubmitResults} style={{ flex: 1, padding: "13px", background: t.rummyAccent, border: "none", borderRadius: "10px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>
                {state.currentRound === ROUNDS.length - 1 ? "Finish Game" : "Next Round →"}
              </button>
            </div>
          </div>
        )}

        {positionChart}

        {/* Scoreboard: round-by-round table, at the bottom so entry stays on top */}
        {state.scores[0]?.length > 0 && (
          <>
            <div style={{ fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", margin: "24px 0 10px" }}>Round by round</div>
            <JudgementScoreboard t={t} names={state.names.slice(0, state.playerCount)} scores={state.scores} />
          </>
        )}
      </div>

      {shareModal}
      {namesModal}
      {endModal}

      {/* Restart modal */}
      {showRestart && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
          <div style={{ background: t.rummyCard, borderRadius: "20px", padding: "28px 24px", maxWidth: "360px", width: "100%", textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>🔄</div>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "8px" }}>Restart Game?</div>
            <div style={{ color: t.rummyMuted, fontSize: "14px", marginBottom: "24px" }}>All scores will be cleared.</div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => setShowRestart(false)} style={{ flex: 1, padding: "12px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", color: t.text, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>Cancel</button>
              <button onClick={handleRestart} style={{ flex: 1, padding: "12px", background: "#c0392b", border: "none", borderRadius: "12px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>Restart</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
