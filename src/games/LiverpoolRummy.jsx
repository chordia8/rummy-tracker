import { useState, useEffect } from "react";
import { display } from "../theme";
import { Screen, Content, Group, Button, SectionTitle, ConfirmSheet, RulesPanel } from "../ui";
import { GameHeader, PlayerSetup, ScoreEntry, ScoreTable, Standings, WinnerLine } from "./shared";

// ─── RUMMY DATA ───────────────────────────────────────────────────────────────

const CONTRACTS = [
  { round: 1, name: "Two Sets", desc: "2 sets of 3", cards: 10 },
  { round: 2, name: "One Set + One Run", desc: "1 set of 3 + 1 run of 4", cards: 10 },
  { round: 3, name: "Two Runs", desc: "2 runs of 4", cards: 10 },
  { round: 4, name: "Three Sets", desc: "3 sets of 3", cards: 10 },
  { round: 5, name: "Two Sets + One Run", desc: "2 sets of 3 + 1 run of 4", cards: 12 },
  { round: 6, name: "One Set + Two Runs", desc: "1 set of 3 + 2 runs of 4", cards: 12 },
  { round: 7, name: "Three Runs", desc: "3 runs of 4 (no discard)", cards: 12 },
];

const RULES = [
  { title: "Objective", text: "Complete specific contracts each round. Lowest total score after 7 rounds wins." },
  { title: "Buying", text: "If a card is discarded that you want, you may 'buy' it by drawing an extra card from the deck. Only 3 buys per round." },
  { title: "Going Out", text: "Lay down your full contract, then discard. The player who goes out scores 0 for that round." },
  { title: "Scoring", text: "Cards left in hand count against you: number cards = face value, J/Q/K = 10 pts, Ace = 15 pts, Joker = 25 pts." },
  { title: "Sets", text: "3 or more cards of the same rank (e.g. three 7s). Jokers can be used as wild cards — max 1 joker per set." },
  { title: "Runs", text: "4 or more consecutive cards of the same suit (e.g. 4-5-6-7 of hearts). Jokers can fill gaps — max 1 joker per run." },
  { title: "Round 7", text: "Final round — no discard when going out. You must use all cards in your hand." },
];

// ─── DEFAULT NAMES ────────────────────────────────────────────────────────────

const DEFAULT_NAMES = ["Player 1", "Player 2", "Player 3", "Player 4", "Player 5", "Player 6", "Player 7", "Player 8"];
const STORAGE_KEY = "liverpool-rummy-state";
const defaultRummyState = () => ({ phase: "setup", playerCount: 5, names: [...DEFAULT_NAMES], scores: Array(5).fill(null).map(() => []), currentRound: 0 });
function loadRummyState() {
  try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : defaultRummyState(); } catch { return defaultRummyState(); }
}

// ─── RUMMY COMPONENTS ─────────────────────────────────────────────────────────

export function LiverpoolRummy({ t, onBack }) {
  const saved = loadRummyState();
  const [phase, setPhase] = useState(saved.phase);
  const [playerCount, setPlayerCount] = useState(saved.playerCount || 5);
  const [names, setNames] = useState(saved.names);
  const [scores, setScores] = useState(saved.scores);
  const [currentRound, setCurrentRound] = useState(saved.currentRound);
  const [inputs, setInputs] = useState(Array(8).fill(""));
  const [showContract, setShowContract] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [showRestart, setShowRestart] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ phase, playerCount, names, scores, currentRound })); } catch { /* storage full or private mode */ }
  }, [phase, playerCount, names, scores, currentRound]);

  const totalScore = (i) => scores[i]?.reduce((a, b) => a + b, 0) ?? 0;
  const handleNameChange = (i, val) => { const n = [...names]; n[i] = val; setNames(n); };
  const handleStart = () => {
    setNames(DEFAULT_NAMES.slice(0, playerCount).map((n, i) => names[i]?.trim() || n));
    setScores(Array(playerCount).fill(null).map(() => []));
    setPhase("game"); setShowContract(true);
  };
  const handleInputChange = (i, val) => { const arr = [...inputs]; arr[i] = val; setInputs(arr); };
  const handleSubmitRound = () => {
    const newScores = scores.map((s, i) => { const val = parseInt(inputs[i], 10); return [...s, isNaN(val) ? 0 : val]; });
    setScores(newScores); setInputs(Array(8).fill(""));
    if (currentRound + 1 >= CONTRACTS.length) { setPhase("end"); } else { setCurrentRound(currentRound + 1); setShowContract(true); }
  };
  const handleBack = () => {
    if (phase === "end") { setPhase("game"); setCurrentRound(CONTRACTS.length - 1); setScores(scores.map(s => s.slice(0, -1))); setInputs(Array(8).fill("")); setShowContract(true); return; }
    if (currentRound === 0) return;
    setScores(scores.map(s => s.slice(0, -1))); setCurrentRound(currentRound - 1); setInputs(Array(8).fill("")); setShowContract(true);
  };
  const handleRestart = () => {
    setPhase("setup"); setNames(DEFAULT_NAMES.slice(0, 8)); setScores(Array(playerCount).fill(null).map(() => []));
    setCurrentRound(0); setInputs(Array(8).fill("")); setShowContract(true); setShowRules(false); setShowRestart(false);
    localStorage.removeItem(STORAGE_KEY);
  };
  const getRanking = () => [...names].slice(0, playerCount).map((name, i) => ({ name, total: totalScore(i) })).sort((a, b) => a.total - b.total);
  const contract = CONTRACTS[currentRound];
  const players = names.slice(0, playerCount);
  const totals = players.map((_, i) => totalScore(i));

  return (
    <Screen t={t}>
      <GameHeader t={t} onBack={onBack} title="Liverpool Rummy"
        subtitle={phase === "game" ? `Round ${currentRound + 1} of ${CONTRACTS.length}` : phase === "end" ? "Final results" : "New game"}
        inGame={phase !== "setup"} showRules={showRules} onRules={() => setShowRules(!showRules)} onRestart={() => setShowRestart(true)} />

      {showRestart && (
        <ConfirmSheet t={t} title="Restart game?" body="All scores will be cleared." confirmLabel="Restart"
          onConfirm={handleRestart} onCancel={() => setShowRestart(false)} />
      )}

      <Content>
        {showRules && <RulesPanel t={t} rules={RULES} onClose={() => setShowRules(false)} />}

        {phase === "setup" && (
          <PlayerSetup t={t} counts={[2, 3, 4, 5, 6, 7, 8]} playerCount={playerCount} setPlayerCount={setPlayerCount}
            names={names} onNameChange={handleNameChange} placeholder={i => DEFAULT_NAMES[i]} onStart={handleStart} />
        )}

        {phase === "game" && (
          <>
            {showContract ? (
              <Group t={t} style={{ padding: "16px 16px 12px" }}>
                <div style={{ fontSize: 14, color: t.muted }}>Round {currentRound + 1} contract</div>
                <div style={{ ...display(34), color: t.ink, margin: "6px 0 6px" }}>{contract.name}</div>
                <div style={{ fontSize: 16, color: t.body }}>{contract.desc}</div>
                <div style={{ fontSize: 14, color: t.muted, marginTop: 2 }}>Deal {contract.cards} cards</div>
                {currentRound === 6 && <div style={{ fontSize: 14, color: t.red, fontWeight: 600, marginTop: 8 }}>Final round: no discard allowed</div>}
                <Button t={t} size="sm" variant="quiet" icon="up" onClick={() => setShowContract(false)} style={{ marginTop: 8, marginLeft: -10, color: t.muted }}>Hide contract</Button>
              </Group>
            ) : (
              <Button t={t} size="sm" icon="down" onClick={() => setShowContract(true)}>Show round {currentRound + 1} contract</Button>
            )}

            <SectionTitle t={t} right="Points left in hand">Scores</SectionTitle>
            <ScoreEntry t={t} names={players} totals={totals} inputs={inputs} onInput={handleInputChange} />
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              {currentRound > 0 && <Button t={t} icon="back" onClick={handleBack} style={{ flex: 1 }}>Back</Button>}
              <Button t={t} variant="primary" onClick={handleSubmitRound} style={{ flex: 2.4 }}>
                {currentRound + 1 < CONTRACTS.length ? "Next round" : "Finish game"}
              </Button>
            </div>

            {scores[0]?.length > 0 && (
              <>
                <SectionTitle t={t} right="Lowest wins">Scoreboard</SectionTitle>
                <ScoreTable t={t} names={players} scores={scores} lowWins />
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
            <ScoreTable t={t} names={players} scores={scores} lowWins rounds={CONTRACTS.length} />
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
