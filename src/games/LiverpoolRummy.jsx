import { useState, useEffect } from "react";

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
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ phase, playerCount, names, scores, currentRound })); } catch {}
  }, [phase, playerCount, names, scores, currentRound]);

  const totalScore = (i) => scores[i]?.reduce((a, b) => a + b, 0) ?? 0;
  const handleNameChange = (i, val) => { const n = [...names]; n[i] = val; setNames(n); };
  const handleStart = () => {
    setNames(DEFAULT_NAMES.slice(0, playerCount).map((n, i) => names[i] || n));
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

  const btn = (label, onClick, style = {}) => (
    <button onClick={onClick} style={{ background: "transparent", border: `1px solid ${t.border}`, borderRadius: 6, color: t.textMuted, fontSize: 12, padding: "6px 14px", cursor: "pointer", fontFamily: "Georgia, serif", ...style }}>{label}</button>
  );

  return (
    <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "Georgia, serif", color: t.text }}>
      <div style={{ background: t.rummyHeader, borderBottom: `1px solid ${t.rummyCardBorder}`, padding: "20px 24px 16px", textAlign: "center", position: "sticky", top: 0, zIndex: 10 }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: t.rummyHeaderText, fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 4 }}>Card Game Tracker</div>
        <div style={{ fontSize: 24, fontWeight: "bold", color: t.rummyHeaderText, letterSpacing: 1 }}>Liverpool Rummy</div>
        {phase === "game" && <div style={{ fontSize: 13, color: t.rummyMuted, marginTop: 4 }}>Round {currentRound + 1} of {CONTRACTS.length}</div>}
        {phase !== "setup" && (
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 10 }}>
            {btn("📖 Rules", () => setShowRules(!showRules), { color: t.rummyAccent, border: `1px solid ${t.rummyAccent}55` })}
            {btn("🔄 Restart", () => setShowRestart(true), { color: t.rummyDanger, border: `1px solid ${t.rummyDanger}55` })}
          </div>
        )}
      </div>

      {showRules && (
        <div style={{ background: t.bgAlt, borderBottom: `1px solid ${t.border}`, padding: "16px 24px" }}>
          {RULES.map(r => (
            <div key={r.title} style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: t.rummyAccent, fontWeight: "bold", marginBottom: 2 }}>{r.title}</div>
              <div style={{ fontSize: 13, color: t.textBody, lineHeight: 1.5 }}>{r.text}</div>
            </div>
          ))}
          {btn("Close ✕", () => setShowRules(false), { marginTop: 4, color: t.textMuted })}
        </div>
      )}

      {showRestart && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: "24px" }}>
          <div style={{ background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 14, padding: "28px 24px", maxWidth: 320, width: "100%", textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: "bold", color: t.text, marginBottom: 8 }}>Restart Game?</div>
            <div style={{ fontSize: 13, color: t.textBody, marginBottom: 20 }}>All scores will be cleared.</div>
            <div style={{ display: "flex", gap: 10 }}>
              {btn("Cancel", () => setShowRestart(false), { flex: 1, padding: "12px" })}
              <button onClick={handleRestart} style={{ flex: 1, background: t.rummyDanger, border: "none", borderRadius: 8, color: "#fff", fontSize: 14, fontWeight: "bold", padding: "12px", cursor: "pointer", fontFamily: "Georgia, serif" }}>Restart</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth: 540, margin: "0 auto", padding: "24px 16px" }}>
        {phase === "setup" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 8 }}>New Game</div>
              <div style={{ fontSize: 26, fontWeight: "bold", color: t.text }}>How many players?</div>
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 28 }}>
              {[2, 3, 4, 5, 6, 7, 8].map(n => (
                <button key={n} onClick={() => setPlayerCount(n)} style={{ width: 42, height: 42, borderRadius: "50%", border: `2px solid ${playerCount === n ? t.rummyAccent : t.border}`, background: playerCount === n ? t.rummyAccent : "transparent", color: playerCount === n ? "#0f1117" : t.text, fontSize: 16, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif", transition: "all 0.2s" }}>{n}</button>
              ))}
            </div>
            <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Player Names</div>
            {Array.from({ length: playerCount }).map((_, i) => (
              <input key={i} value={names[i] || ""} onChange={e => handleNameChange(i, e.target.value)} placeholder={DEFAULT_NAMES[i]} style={{ display: "block", width: "100%", boxSizing: "border-box", background: t.rummyInputBg, border: `1px solid ${t.border}`, borderRadius: 10, color: t.text, fontSize: 15, padding: "12px 14px", marginBottom: 8, outline: "none", fontFamily: "Georgia, serif" }} />
            ))}
            <button onClick={handleStart} style={{ width: "100%", marginTop: 16, background: `linear-gradient(135deg, ${t.rummyAccent}, ${t.rummyAccentLight})`, color: "#0f1117", border: "none", borderRadius: 12, padding: "16px", fontSize: 17, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif" }}>Start Game →</button>
          </div>
        )}

        {phase === "game" && (
          <div>
            {showContract && (
              <div style={{ background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 20px 16px", marginBottom: 20, textAlign: "center" }}>
                <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 6 }}>Round {currentRound + 1}</div>
                <div style={{ fontSize: 22, fontWeight: "bold", color: t.rummyAccent, marginBottom: 4 }}>{contract.name}</div>
                <div style={{ fontSize: 15, color: t.text, marginBottom: 4 }}>{contract.desc}</div>
                <div style={{ fontSize: 13, color: t.rummyMuted }}>Deal {contract.cards} cards</div>
                {currentRound === 6 && <div style={{ fontSize: 12, color: t.rummyAccent, marginTop: 8, fontStyle: "italic" }}>★ Final round — no discard allowed</div>}
                <div style={{ marginTop: 14 }}>{btn("Got it ✓", () => setShowContract(false))}</div>
              </div>
            )}
            {!showContract && (
              <button onClick={() => setShowContract(true)} style={{ marginBottom: 16, background: "transparent", border: `1px solid ${t.border}`, borderRadius: 6, color: t.rummyAccent, fontSize: 12, padding: "6px 14px", cursor: "pointer", fontFamily: "Georgia, serif" }}>↑ Show Contract</button>
            )}
            <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Enter Scores</div>
            {names.slice(0, playerCount).map((name, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "10px 14px" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, color: t.text }}>{name}</div>
                  <div style={{ fontSize: 12, color: t.rummyMuted }}>Total: {totalScore(i)}</div>
                </div>
                <input type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" value={inputs[i]} onChange={e => handleInputChange(i, e.target.value.replace(/\D/g, ""))} placeholder="pts" style={{ width: 72, background: t.rummyInputBg, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 16, padding: "8px 10px", outline: "none", textAlign: "center", fontFamily: "Georgia, serif" }} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              {currentRound > 0 && (
                <button onClick={handleBack} style={{ flex: 1, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "15px", fontSize: 15, color: t.textBody, cursor: "pointer", fontFamily: "Georgia, serif" }}>← Back</button>
              )}
              <button onClick={handleSubmitRound} style={{ flex: 3, background: `linear-gradient(135deg, ${t.rummyAccent}, ${t.rummyAccentLight})`, color: "#0f1117", border: "none", borderRadius: 10, padding: "15px", fontSize: 16, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif" }}>
                {currentRound + 1 < CONTRACTS.length ? "Submit & Next Round →" : "Submit Final Round"}
              </button>
            </div>
            {scores[0]?.length > 0 && (
              <div style={{ marginTop: 32 }}>
                <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Scoreboard</div>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: "left", color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}` }}>Player</th>
                        {scores[0].map((_, r) => <th key={r} style={{ color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>R{r + 1}</th>)}
                        <th style={{ color: t.rummyAccent, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {names.slice(0, playerCount).map((name, i) => (
                        <tr key={i}>
                          <td style={{ padding: "8px 8px", color: t.text, borderBottom: `1px solid ${t.bgAlt}` }}>{name}</td>
                          {scores[i].map((s, r) => <td key={r} style={{ padding: "8px 8px", color: t.textBody, textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{s}</td>)}
                          <td style={{ padding: "8px 8px", color: t.rummyAccent, fontWeight: "bold", textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{totalScore(i)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {phase === "end" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 8 }}>Game Over</div>
              <div style={{ fontSize: 28, fontWeight: "bold", color: t.text }}>Final Results</div>
              <div style={{ fontSize: 13, color: t.rummyMuted, marginTop: 4 }}>Lowest score wins</div>
            </div>
            {getRanking().map((p, rank) => (
              <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 14, background: rank === 0 ? t.bgCard : t.bgAlt, border: `1px solid ${rank === 0 ? t.rummyAccent + "88" : t.border}`, borderRadius: 12, padding: "14px 18px", marginBottom: 10 }}>
                <div style={{ fontSize: rank === 0 ? 22 : 18, width: 36, textAlign: "center", color: rank === 0 ? t.rummyAccent : t.rummyMuted }}>{rank === 0 ? "🏆" : `#${rank + 1}`}</div>
                <div style={{ flex: 1 }}><div style={{ fontSize: 17, color: rank === 0 ? t.text : t.textBody, fontWeight: rank === 0 ? "bold" : "normal" }}>{p.name}</div></div>
                <div style={{ fontSize: 20, color: rank === 0 ? t.rummyAccent : t.rummyMuted, fontWeight: "bold" }}>{p.total}</div>
              </div>
            ))}
            <div style={{ marginTop: 28 }}>
              <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Full Scoreboard</div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}` }}>Player</th>
                      {CONTRACTS.map((_, r) => <th key={r} style={{ color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>R{r + 1}</th>)}
                      <th style={{ color: t.rummyAccent, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {names.slice(0, playerCount).map((name, i) => (
                      <tr key={i}>
                        <td style={{ padding: "8px 8px", color: t.text, borderBottom: `1px solid ${t.bgAlt}` }}>{name}</td>
                        {scores[i].map((s, r) => <td key={r} style={{ padding: "8px 8px", color: t.textBody, textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{s}</td>)}
                        <td style={{ padding: "8px 8px", color: t.rummyAccent, fontWeight: "bold", textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{totalScore(i)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              <button onClick={handleBack} style={{ flex: 1, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "15px", fontSize: 15, color: t.textBody, cursor: "pointer", fontFamily: "Georgia, serif" }}>← Back</button>
              <button onClick={handleRestart} style={{ flex: 3, background: `linear-gradient(135deg, ${t.rummyAccent}, ${t.rummyAccentLight})`, color: "#0f1117", border: "none", borderRadius: 10, padding: "15px", fontSize: 16, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif" }}>Play Again</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
