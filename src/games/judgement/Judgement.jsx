import { useState, useEffect, useRef } from "react";
import { loadJudgementState, loadJudgementRound, buildJudgementRounds, defaultJudgementState, JUDGEMENT_STORAGE_KEY, JUDGEMENT_ROUND_KEY, liveHttpUrl, packLiveState, makeLiveId, makeLiveKey, livePublicKey, liveLink, signLive, makeGameId, savePastGame, deletePastGame, calcJudgementScore, withTiedRanks, JUDGEMENT_TRUMP_CYCLE } from "./logic";
import { LiveShareModal, JudgementNamesModal, JudgementBidCount, JudgementScoreboard, RoundStrip, TrumpBlock } from "./parts";
import { JudgementPositionChart } from "./PositionChart";
import { ReplayShareButton, JudgementReplay, JudgementPastGames } from "./Replay";
import { display, num, signed, RADIUS, inputStyle, scoreInputStyle } from "../../theme";
import { Screen, Content, TopBar, ActionRow, Button, Group, Row, SectionTitle, NumberPicker, Segmented, ConfirmSheet, RulesPanel, Dot, Pip } from "../../ui";
import { Standings, WinnerLine } from "../shared";

const JUDGEMENT_RULES = [
  { title: "Objective", text: "Predict exactly how many tricks you'll win each round. Score points only if you hit your bid exactly." },
  { title: "Round Structure", text: "The number of cards dealt per round is configured before the game starts. Each round, one player leads a trick; others must follow suit if able. Highest trump wins; if no trump played, highest card of the led suit wins." },
  { title: "Bidding", text: "All players reveal their bid simultaneously (fist down, fingers up). There is no restriction on the total bids — they can equal the number of tricks available." },
  { title: "Trump", text: "Trump rotates on a fixed 5-round cycle: ♠ Spades → ♥ Hearts → ♣ Clubs → ♦ Diamonds → ∅ No Trump, then repeats. So rounds 1, 6, 11... are Spades; rounds 5, 10, 15... are No Trump." },
  { title: "Scoring", text: "Bid 0 and make 0 → +5. Bid 0 and miss → −5. Bid N (≥1) and hit exactly → +10×N. Bid N (≥1) and miss → −10×N. Only an exact hit scores — overbidding and underbidding both lose the same amount." },
];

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
  const liveId = state.liveId, liveKey = state.liveKey;
  const livePayload = liveId ? JSON.stringify(packLiveState(state, subPhase)) : null;
  useEffect(() => {
    if (!liveId || !liveKey) return;
    let cancelled = false;
    let retryTimer;
    const sendTimer = setTimeout(async () => {
      setLiveStatus("sending");
      try {
        const body = await signLive(liveKey, { ...JSON.parse(livePayload), ts: Date.now() });
        const res = await fetch(liveHttpUrl(liveId, livePublicKey(liveKey)), { method: "POST", body });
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
  }, [liveId, liveKey, livePayload, liveRetry]);

  const openShare = () => {
    // Links from before signing existed have no key, so they get a fresh id and key.
    if (!state.liveId || !state.liveKey) makeLiveKey().then(key => setState(s => ({ ...s, liveId: makeLiveId(), liveKey: key })));
    setShowShare(true);
  };
  const stopSharing = () => {
    setState(s => ({ ...s, liveId: null, liveKey: null }));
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
      names: s.names.map((n, i) => n?.trim() || `Player ${i + 1}`), // blank = default name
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
    fresh.liveKey = state.liveKey;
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

  const handleBackFromBids = () => {
    if (state.currentRound === 0) {
      setState(s => ({ ...s, phase: "setup", bids: [] }));
    } else {
      setState(s => ({ ...s, currentRound: s.currentRound - 1, bids: [], scores: s.scores.map(arr => arr.slice(0, s.currentRound - 1)) }));
    }
    setBidInputs(Array(state.playerCount).fill(""));
    setSubPhase("bidding");
  };

  const handleBackFromResults = () => {
    setHitInputs(Array(state.playerCount).fill(null));
    setSubPhase("bidding");
  };

  const toggleHit = (i, value) => setHitInputs(prev => { const v = [...prev]; v[i] = prev[i] === value ? null : value; return v; });

  const players = state.names.slice(0, state.playerCount);
  const totals = state.scores.map(arr => arr.reduce((a, b) => a + b, 0));
  const ranked = withTiedRanks(players
    .map((name, i) => ({ name, i, key: i, total: totals[i] }))
    .sort((a, b) => b.total - a.total));

  const liveOn = !!state.liveId && !!state.liveKey;
  const liveButton = (
    <Button t={t} size="sm" icon={liveOn ? undefined : "live"} onClick={openShare} active={liveOn} style={{ flex: 1 }}>
      {liveOn && <Dot color={liveStatus === "error" ? t.red : t.green} />}Live
    </Button>
  );
  const shareModal = showShare && state.liveId && state.liveKey && (
    <LiveShareModal t={t} link={liveLink(state.liveId, livePublicKey(state.liveKey))} status={liveStatus} onClose={() => setShowShare(false)} onStop={stopSharing} />
  );
  const namesModal = showNames && (
    <JudgementNamesModal t={t} names={players} onClose={() => setShowNames(false)}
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
      <SectionTitle t={t}>Position over time</SectionTitle>
      <JudgementPositionChart t={t} names={players} scores={state.scores.slice(0, state.playerCount)} totalRounds={state.phase === "finished" ? playedRounds : ROUNDS.length} />
    </>
  );
  const restartSheet = showRestart && (
    <ConfirmSheet t={t} title={state.phase === "finished" ? "Start a new game?" : "Restart game?"} body="All scores will be cleared." confirmLabel="Restart"
      onConfirm={handleRestart} onCancel={() => setShowRestart(false)} />
  );

  // End early: final scores = rounds scored so far; the unscored round in
  // progress is dropped. Saved to Past Games like a normal finish. Resume puts
  // the game back at that round (same game id, so Past Games gets replaced).
  const endEarly = () => {
    const gameId = state.gameId || makeGameId();
    const finishedAt = Date.now();
    savePastGame({ id: gameId, t: finishedAt, cfg: roundConfig, names: players, scores: state.scores.slice(0, state.playerCount) });
    setState(s => ({ ...s, phase: "finished", bids: [], gameId, finishedAt, endedEarly: true }));
    setShowEndEarly(false);
  };
  const resumeGame = () => setState(s => ({ ...s, phase: "playing", endedEarly: false, finishedAt: null }));
  const endModal = showEndEarly && (
    <ConfirmSheet t={t} tone="primary" title="End game now?" confirmLabel="End game" onConfirm={endEarly} onCancel={() => setShowEndEarly(false)}
      body={`Final scores use the ${playedRounds} round${playedRounds !== 1 ? "s" : ""} played. Round ${state.currentRound + 1} hasn't been scored, so it won't count. You can resume from the final screen.`} />
  );

  // ── Past game replay ──
  if (replayGame) {
    return <JudgementReplay t={t} game={replayGame} onBack={() => setReplayGame(null)}
      onDelete={() => { deletePastGame(replayGame.id); setReplayGame(null); }} />;
  }

  // ── Setup screen ──
  if (state.phase === "setup") {
    const setConfig = patch => setState(s => ({ ...s, roundConfig: { ...roundConfig, ...patch } }));
    const preview = buildJudgementRounds(roundConfig);
    return (
      <Screen t={t}>
        <TopBar t={t} onBack={onBack} title="Judgement" subtitle="New game" />
        <Content>
          <SectionTitle t={t} style={{ marginTop: 8 }}>Players</SectionTitle>
          <NumberPicker t={t} label="Number of players" values={[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]} value={state.playerCount}
            onChange={n => setState(s => ({ ...s, playerCount: n }))} />

          <SectionTitle t={t}>Names</SectionTitle>
          <Group t={t}>
            {Array.from({ length: state.playerCount }, (_, i) => (
              <Row key={i} style={{ padding: "8px 12px 8px 16px" }}>
                <span style={{ ...display(20, 750), color: t.muted, width: 20, textAlign: "right" }}>{i + 1}</span>
                <input type="search" autoComplete="off" autoCorrect="off" spellCheck={false} aria-label={`Player ${i + 1} name`}
                  value={state.names[i] && state.names[i] !== `Player ${i + 1}` ? state.names[i] : ""}
                  onChange={e => {
                    const names = [...state.names];
                    names[i] = e.target.value;
                    setState(s => ({ ...s, names }));
                  }}
                  placeholder={`Player ${i + 1}`}
                  style={{ ...inputStyle(t), background: "transparent", border: "1px solid transparent", padding: "0 4px" }} />
              </Row>
            ))}
          </Group>

          <SectionTitle t={t}>Most cards in a hand</SectionTitle>
          <NumberPicker t={t} label="Most cards in a hand" values={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]} value={roundConfig.maxCards} onChange={n => setConfig({ maxCards: n })} />

          <SectionTitle t={t}>Order</SectionTitle>
          <Segmented t={t} label="Order of rounds" value={roundConfig.direction} onChange={v => setConfig({ direction: v })}
            options={[{ value: "down", label: "Down" }, { value: "up", label: "Up" }, { value: "mountain", label: "Down, then up" }]} />

          {roundConfig.maxCards > 1 && (
            <>
              <SectionTitle t={t}>Rounds with 1 card</SectionTitle>
              <NumberPicker t={t} label="Rounds with 1 card" values={[1, 2, 3, 4, 5]} value={roundConfig.roundsAtOne} onChange={n => setConfig({ roundsAtOne: n })} />
            </>
          )}

          <SectionTitle t={t} right={`${preview.length} rounds`}>Cards dealt each round</SectionTitle>
          <RoundStrip t={t} rounds={preview} />

          <Button t={t} variant="primary" onClick={handleStart} style={{ width: "100%", marginTop: 24 }}>Start game</Button>
          <JudgementPastGames t={t} onOpen={setReplayGame} />
        </Content>
      </Screen>
    );
  }

  // ── Finished screen ──
  if (state.phase === "finished") {
    const early = playedRounds < ROUNDS.length;
    return (
      <Screen t={t}>
        <TopBar t={t} onBack={onBack} title="Final scores" sticky={false}
          subtitle={early ? `Judgement, ended after ${playedRounds} of ${ROUNDS.length} rounds` : `Judgement, all ${ROUNDS.length} rounds`}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", gap: 8, flex: "1 1 100%" }}>
              {liveButton}
              <ReplayShareButton t={t} game={{ id: state.gameId ?? null, t: state.finishedAt ?? null, cfg: roundConfig, names: players, scores: state.scores.slice(0, state.playerCount) }} style={{ flex: 1.4 }} />
            </div>
            <div style={{ display: "flex", gap: 8, flex: "1 1 100%" }}>
              {early && <Button t={t} size="sm" icon="resume" onClick={resumeGame} style={{ flex: 1 }}>Resume</Button>}
              <Button t={t} size="sm" variant="danger" icon="restart" onClick={() => setShowRestart(true)} style={{ flex: 1 }}>New game</Button>
            </div>
          </div>
        </TopBar>
        <Content>
          <WinnerLine t={t} ranking={ranked} />
          <Standings t={t} ranking={ranked} signedTotals />
          <p style={{ fontSize: 14, color: t.muted, margin: "10px 2px 0", lineHeight: 1.45 }}>Saved to Past games on this phone. Share replay sends a link anyone can open.</p>
          {positionChart}
        </Content>
        {shareModal}
        {restartSheet}
      </Screen>
    );
  }

  // ── Playing screen ──
  const currentTrump = JUDGEMENT_TRUMP_CYCLE[state.currentRound % 5];
  const bidTotal = bidInputs.reduce((a, v) => { const n = parseInt(v); return a + (isNaN(n) ? 0 : n); }, 0);
  const marked = hitInputs.filter(v => v !== null).length;

  return (
    <Screen t={t}>
      <TopBar t={t} onBack={onBack} title="Judgement"
        subtitle={<>
          <span style={num}>Round {state.currentRound + 1} of {ROUNDS.length}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: currentTrump.pip === "heart" || currentTrump.pip === "diamond" ? t.red : t.ink, fontWeight: 600 }}>
            <Pip suit={currentTrump.pip} size={12} />{currentTrump.suit}
          </span>
        </>}>
        <ActionRow>
          <Button t={t} size="sm" icon="rules" active={showRules} onClick={() => setShowRules(r => !r)} aria-expanded={showRules} style={{ flex: 1 }}>Rules</Button>
          {liveButton}
          <Button t={t} size="sm" variant="danger" icon="restart" onClick={() => setShowRestart(true)} style={{ flex: 1 }}>Restart</Button>
        </ActionRow>
      </TopBar>

      <Content>
        {showRules && <RulesPanel t={t} rules={JUDGEMENT_RULES} onClose={() => setShowRules(false)} />}

        <TrumpBlock t={t} trump={currentTrump} cards={tricks} round={state.currentRound + 1} total={ROUNDS.length}>
          <RoundStrip t={t} rounds={ROUNDS} current={state.currentRound} playedCount={state.currentRound} />
        </TrumpBlock>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "10px -6px 0" }}>
          {playedRounds >= 1
            ? <Button t={t} size="sm" variant="quiet" icon="flag" onClick={() => setShowEndEarly(true)} style={{ color: t.muted }}>End game early</Button>
            : <span />}
          <Button t={t} size="sm" variant="quiet" icon="pencil" onClick={() => setShowNames(true)} style={{ color: t.blue }}>Edit names</Button>
        </div>

        {/* Bidding phase */}
        {subPhase === "bidding" && (
          <>
            <SectionTitle t={t} style={{ marginTop: 12 }} right={<JudgementBidCount total={bidTotal} tricks={tricks} t={t} />}>Bids</SectionTitle>
            <Group t={t}>
              {players.map((name, i) => (
                <Row key={i} style={{ padding: "8px 12px 8px 16px" }}>
                  <div style={{ flex: 1, minWidth: 0, fontSize: 16, fontWeight: 600, color: t.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</div>
                  <input
                    type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" aria-label={`${name} bid`} placeholder="0"
                    value={bidInputs[i] ?? ""}
                    onChange={e => {
                      const vals = [...bidInputs];
                      vals[i] = e.target.value.replace(/\D/g, "");
                      setBidInputs(vals);
                    }}
                    style={scoreInputStyle(t)}
                  />
                </Row>
              ))}
            </Group>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <Button t={t} icon="back" onClick={handleBackFromBids} style={{ flex: 1 }}>Back</Button>
              <Button t={t} variant="primary" onClick={handleSubmitBids} style={{ flex: 2.4 }}>Lock bids</Button>
            </div>
          </>
        )}

        {/* Results phase */}
        {subPhase === "results" && (
          <>
            <SectionTitle t={t} style={{ marginTop: 12 }} right={<>
              <JudgementBidCount total={state.bids.reduce((a, b) => a + b, 0)} tricks={tricks} t={t} />
              <div style={num}>{marked} of {state.playerCount} marked</div>
            </>}>Results</SectionTitle>
            <Group t={t}>
              {players.map((name, i) => {
                const bid = state.bids[i];
                const hit = hitInputs[i];
                const score = hit === null ? null : calcJudgementScore(bid, hit ? bid : (bid === 0 ? 1 : 0));
                return (
                  <Row key={i} style={{ padding: "8px 10px 8px 16px", gap: 10 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 16, fontWeight: 600, color: t.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</div>
                      <div style={{ fontSize: 14, color: t.muted, ...num }}>
                        Bid {bid}
                        {score !== null && <span style={{ marginLeft: 8, fontWeight: 650, color: score >= 0 ? t.green : t.red }}>{signed(score)}</span>}
                      </div>
                    </div>
                    <div role="radiogroup" aria-label={`${name} result`} style={{ display: "flex", background: t.sunk, border: `1px solid ${t.line}`, borderRadius: RADIUS.button, padding: 3, gap: 3, flexShrink: 0 }}>
                      {[[true, "Hit", t.green, t.greenSoft], [false, "Bust", t.red, t.redSoft]].map(([value, label, fg, bg]) => {
                        const on = hit === value;
                        return (
                          <button key={label} type="button" role="radio" aria-checked={on} className="press" onClick={() => toggleHit(i, value)} style={{
                            width: 62, height: 38, borderRadius: 7, cursor: "pointer", fontSize: 15, fontWeight: 650,
                            border: `1px solid ${on ? fg : "transparent"}`, background: on ? bg : "transparent", color: on ? fg : t.muted,
                          }}>{label}</button>
                        );
                      })}
                    </div>
                  </Row>
                );
              })}
            </Group>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <Button t={t} icon="back" onClick={handleBackFromResults} style={{ flex: 1 }}>Back</Button>
              <Button t={t} variant="primary" onClick={handleSubmitResults} style={{ flex: 2.4 }}>
                {state.currentRound === ROUNDS.length - 1 ? "Finish game" : "Next round"}
              </Button>
            </div>
          </>
        )}

        {positionChart}

        {/* Scoreboard: round-by-round table, at the bottom so entry stays on top */}
        {state.scores[0]?.length > 0 && (
          <>
            <SectionTitle t={t}>Round by round</SectionTitle>
            <JudgementScoreboard t={t} names={players} scores={state.scores} />
          </>
        )}
      </Content>

      {shareModal}
      {namesModal}
      {endModal}
      {restartSheet}
    </Screen>
  );
}
