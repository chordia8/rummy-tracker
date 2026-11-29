import { useState, useEffect } from "react";
import { RADIUS } from "../theme";
import { Screen, Content, Button, SectionTitle, ConfirmSheet, RulesPanel, Icon } from "../ui";
import { GameHeader, PlayerSetup, ScoreEntry, ScoreTable, Standings, WinnerLine } from "./shared";

// ─── CABO DATA ────────────────────────────────────────────────────────────────

const CABO_STORAGE_KEY = "cabo-state";
const CABO_POWER_CARDS = [
  { label: "7 / 8", action: "Peek", desc: "Look at one of your own face-down cards." },
  { label: "9 / 10", action: "Spy", desc: "Look at one of an opponent's face-down cards." },
  { label: "J / Q", action: "Blind Swap", desc: "Swap one of your cards with an opponent's — neither player looks." },
  { label: "Black King", action: "Seen Swap", desc: "Swap one of your cards with an opponent's — you may look at both before deciding." },
  { label: "Red King", action: "0 pts", desc: "Worth 0 points. Keep it!" },
];
const defaultCaboState = () => ({ phase: "setup", playerCount: 4, names: Array(8).fill(""), scores: Array(8).fill(null).map(() => []), currentRound: 0 });
function loadCaboState() {
  try { const raw = localStorage.getItem(CABO_STORAGE_KEY); return raw ? JSON.parse(raw) : defaultCaboState(); } catch { return defaultCaboState(); }
}

// ─── CABO TRACKER ─────────────────────────────────────────────────────────────

const CABO_RULES = [
  { title: "Objective", text: "Have the lowest total card value when the round ends. Kings = 0 pts, Aces = 1 pt, number cards = face value, J/Q = 10 pts." },
  { title: "The Deal", text: "Each player is dealt 4 cards face-down in a row. Before play begins, everyone peeks at their two outer cards once — memorise them!" },
  { title: "On Your Turn", text: "Draw from the deck (swap it with one of your face-down cards, or discard it), OR take the top discard and swap it with one of your cards." },
  { title: "Power Cards", text: "When discarding: 7 or 8 → Peek at one of your own cards. 9 or 10 → Spy on one opponent's card. J or Q → Blind swap: swap one of your cards with an opponent's without looking at either. Black King → Seen swap: swap one of your cards with an opponent's and you may look at both. Red King → Worth 0 pts — keep it!" },
  { title: "Calling Cabo", text: "On your turn instead of drawing, you may call \"Cabo!\" Everyone else gets one final turn, then all cards are revealed and scored." },
  { title: "Penalty", text: "If the player who called Cabo doesn't have the lowest score, they receive a +10 point penalty on top of their actual score." },
  { title: "Winning", text: "Play as many rounds as agreed. Lowest cumulative score wins." },
];

export function Cabo({ t, onBack }) {
  const saved = loadCaboState();
  const [phase, setPhase] = useState(saved.phase);
  const [playerCount, setPlayerCount] = useState(saved.playerCount || 4);
  const [names, setNames] = useState(saved.names);
  const [scores, setScores] = useState(saved.scores);
  const [currentRound, setCurrentRound] = useState(saved.currentRound);
  const [inputs, setInputs] = useState(Array(8).fill(""));
  const [caboCallerIdx, setCaboCallerIdx] = useState(null);
  const [showRules, setShowRules] = useState(false);
  const [showRestart, setShowRestart] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(CABO_STORAGE_KEY, JSON.stringify({ phase, playerCount, names, scores, currentRound })); } catch { /* storage full or private mode */ }
  }, [phase, playerCount, names, scores, currentRound]);

  const totalScore = (i) => scores[i]?.reduce((a, b) => a + b, 0) ?? 0;
  const handleNameChange = (i, val) => { const n = [...names]; n[i] = val; setNames(n); };
  const handleStart = () => {
    setNames(Array(8).fill("").map((_, i) => names[i]?.trim() || `Player ${i + 1}`));
    setScores(Array(playerCount).fill(null).map(() => []));
    setPhase("game");
  };
  const handleInputChange = (i, val) => { const arr = [...inputs]; arr[i] = val; setInputs(arr); };
  const handleSubmitRound = () => {
    const newScores = scores.map((s, i) => {
      let score = parseInt(inputs[i], 10);
      if (isNaN(score)) score = 0;
      if (caboCallerIdx === i) {
        const others = names.slice(0, playerCount).map((_, j) => { const v = parseInt(inputs[j], 10); return isNaN(v) ? 0 : v; }).filter((_, j) => j !== i);
        if (!others.every(o => score <= o)) score += 10;
      }
      return [...s, score];
    });
    setScores(newScores);
    setInputs(Array(8).fill(""));
    setCaboCallerIdx(null);
    setCurrentRound(currentRound + 1);
  };
  const handleBack = () => {
    // "end" is reached without scoring a round, so going back just reopens the game.
    if (phase === "end") { setPhase("game"); return; }
    if (currentRound === 0) return;
    setScores(scores.map(s => s.slice(0, -1))); setCurrentRound(currentRound - 1); setInputs(Array(8).fill("")); setCaboCallerIdx(null);
  };
  const handleRestart = () => {
    setPhase("setup"); setNames(Array(8).fill("")); setScores(Array(playerCount).fill(null).map(() => []));
    setCurrentRound(0); setInputs(Array(8).fill("")); setCaboCallerIdx(null); setShowRules(false); setShowRestart(false);
    localStorage.removeItem(CABO_STORAGE_KEY);
  };
  const getRanking = () => [...names].slice(0, playerCount).map((name, i) => ({ name, total: totalScore(i) })).sort((a, b) => a.total - b.total);

  const players = names.slice(0, playerCount);
  const totals = players.map((_, i) => totalScore(i));
  const powerCards = (
    <span style={{ display: "block" }}>
      {CABO_POWER_CARDS.map(c => (
        <span key={c.label} style={{ display: "flex", gap: 10, marginTop: 6 }}>
          <span style={{ fontWeight: 650, color: t.ink, minWidth: 82, flexShrink: 0 }}>{c.label}</span>
          <span><span style={{ fontWeight: 600 }}>{c.action}.</span> {c.desc}</span>
        </span>
      ))}
    </span>
  );

  return (
    <Screen t={t}>
      <GameHeader t={t} onBack={onBack} title="Cabo"
        subtitle={phase === "game" ? `Round ${currentRound + 1}` : phase === "end" ? "Final results" : "New game"}
        inGame={phase !== "setup"} showRules={showRules} onRules={() => setShowRules(!showRules)} onRestart={() => setShowRestart(true)} />

      {showRestart && (
        <ConfirmSheet t={t} title="Restart game?" body="All scores will be cleared." confirmLabel="Restart"
          onConfirm={handleRestart} onCancel={() => setShowRestart(false)} />
      )}

      <Content>
        {showRules && <RulesPanel t={t} rules={CABO_RULES} onClose={() => setShowRules(false)} renderText={r => (r.title === "Power Cards" ? powerCards : r.text)} />}

        {phase === "setup" && (
          <PlayerSetup t={t} counts={[2, 3, 4, 5, 6, 7, 8]} playerCount={playerCount} setPlayerCount={setPlayerCount}
            names={names} onNameChange={handleNameChange} placeholder={i => `Player ${i + 1}`} onStart={handleStart} />
        )}

        {phase === "game" && (
          <>
            <SectionTitle t={t} style={{ marginTop: 8 }}>Who called Cabo?</SectionTitle>
            <div role="radiogroup" aria-label="Who called Cabo" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[null, ...players.map((_, i) => i)].map(idx => (
                <Button key={idx ?? "none"} t={t} size="sm" role="radio" aria-checked={caboCallerIdx === idx} active={caboCallerIdx === idx}
                  onClick={() => setCaboCallerIdx(idx)}>{idx === null ? "Nobody" : players[idx]}</Button>
              ))}
            </div>
            {caboCallerIdx !== null && (
              <div style={{ display: "flex", gap: 10, marginTop: 12, padding: "10px 12px", background: t.card, border: `1px solid ${t.line}`, borderRadius: RADIUS.input, color: t.body, fontSize: 15, lineHeight: 1.45 }}>
                <Icon name="tip" size={18} style={{ color: t.muted, marginTop: 1 }} />
                <span>If {names[caboCallerIdx]} doesn't have the lowest score, 10 points are added automatically.</span>
              </div>
            )}

            <SectionTitle t={t} right="Card points in hand">Scores</SectionTitle>
            <ScoreEntry t={t} names={players} totals={totals} inputs={inputs} onInput={handleInputChange}
              marks={players.map((_, i) => (caboCallerIdx === i ? <span key="c" style={{ color: t.blue, fontWeight: 600, fontSize: 14 }}>  called Cabo</span> : null))} />
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              {currentRound > 0 && <Button t={t} icon="back" onClick={handleBack} style={{ flex: 1 }}>Back</Button>}
              <Button t={t} variant="primary" onClick={handleSubmitRound} style={{ flex: 2.4 }}>Next round</Button>
            </div>

            {scores[0]?.length > 0 && (
              <>
                <SectionTitle t={t} right="Lowest wins">Scoreboard</SectionTitle>
                <ScoreTable t={t} names={players} scores={scores} lowWins />
                <Button t={t} icon="flag" onClick={() => setPhase("end")} style={{ width: "100%", marginTop: 16 }}>End game and see results</Button>
              </>
            )}
          </>
        )}

        {phase === "end" && (
          <>
            <WinnerLine t={t} ranking={getRanking()} />
            <SectionTitle t={t} right="Lowest score wins" style={{ marginTop: 0 }}>Final results</SectionTitle>
            <Standings t={t} ranking={getRanking()} />
            <SectionTitle t={t}>Every round</SectionTitle>
            <ScoreTable t={t} names={players} scores={scores} lowWins />
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <Button t={t} icon="back" onClick={handleBack} style={{ flex: 1 }}>Back</Button>
              <Button t={t} variant="primary" onClick={handleRestart} style={{ flex: 2.4 }}>Play again</Button>
            </div>
          </>
        )}
      </Content>
    </Screen>
  );
}
