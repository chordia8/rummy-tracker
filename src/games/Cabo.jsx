import { useState, useEffect } from "react";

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
    try { localStorage.setItem(CABO_STORAGE_KEY, JSON.stringify({ phase, playerCount, names, scores, currentRound })); } catch {}
  }, [phase, playerCount, names, scores, currentRound]);

  const totalScore = (i) => scores[i]?.reduce((a, b) => a + b, 0) ?? 0;
  const handleNameChange = (i, val) => { const n = [...names]; n[i] = val; setNames(n); };
  const handleStart = () => {
    setNames(Array(8).fill("").map((_, i) => names[i] || `Player ${i + 1}`));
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
    if (phase === "end") { setPhase("game"); setCurrentRound(currentRound - 1); setScores(scores.map(s => s.slice(0, -1))); setInputs(Array(8).fill("")); setCaboCallerIdx(null); return; }
    if (currentRound === 0) return;
    setScores(scores.map(s => s.slice(0, -1))); setCurrentRound(currentRound - 1); setInputs(Array(8).fill("")); setCaboCallerIdx(null);
  };
  const handleRestart = () => {
    setPhase("setup"); setNames(Array(8).fill("")); setScores(Array(playerCount).fill(null).map(() => []));
    setCurrentRound(0); setInputs(Array(8).fill("")); setCaboCallerIdx(null); setShowRules(false); setShowRestart(false);
    localStorage.removeItem(CABO_STORAGE_KEY);
  };
  const getRanking = () => [...names].slice(0, playerCount).map((name, i) => ({ name, total: totalScore(i) })).sort((a, b) => a.total - b.total);

  const btn = (label, onClick, style = {}) => (
    <button onClick={onClick} style={{ background: "transparent", border: `1px solid ${t.border}`, borderRadius: 6, color: t.textMuted, fontSize: 12, padding: "6px 14px", cursor: "pointer", fontFamily: "Georgia, serif", ...style }}>{label}</button>
  );

  return (
    <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "Georgia, serif", color: t.text }}>
      <div style={{ background: t.rummyHeader, borderBottom: `1px solid ${t.rummyCardBorder}`, padding: "20px 24px 16px", textAlign: "center", position: "sticky", top: 0, zIndex: 10 }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: t.rummyHeaderText, fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 4 }}>Card Game Tracker</div>
        <div style={{ fontSize: 24, fontWeight: "bold", color: t.rummyHeaderText, letterSpacing: 1 }}>Cabo</div>
        {phase === "game" && <div style={{ fontSize: 13, color: t.rummyMuted, marginTop: 4 }}>Round {currentRound + 1}</div>}
        {phase !== "setup" && (
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 10 }}>
            {btn("📖 Rules", () => setShowRules(!showRules), { color: t.rummyAccent, border: `1px solid ${t.rummyAccent}55` })}
            {btn("🔄 Restart", () => setShowRestart(true), { color: t.rummyDanger, border: `1px solid ${t.rummyDanger}55` })}
          </div>
        )}
      </div>

      {showRules && (
        <div style={{ background: t.bgAlt, borderBottom: `1px solid ${t.border}`, padding: "16px 24px" }}>
          {CABO_RULES.map(r => (
            <div key={r.title} style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: t.rummyAccent, fontWeight: "bold", marginBottom: 2 }}>{r.title}</div>
              {r.title === "Power Cards" ? (
                <div>
                  {CABO_POWER_CARDS.map((c, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline", marginBottom: 5 }}>
                      <span style={{ fontSize: 13, fontWeight: "bold", color: t.textBody, minWidth: 76, flexShrink: 0 }}>{c.label}</span>
                      <span style={{ fontSize: 13, color: t.textBody, lineHeight: 1.5 }}><span style={{ fontWeight: "bold" }}>{c.action}:</span> {c.desc}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: t.textBody, lineHeight: 1.5 }}>{r.text}</div>
              )}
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
              <input key={i} value={names[i] || ""} onChange={e => handleNameChange(i, e.target.value)} placeholder={`Player ${i + 1}`} style={{ display: "block", width: "100%", boxSizing: "border-box", background: t.rummyInputBg, border: `1px solid ${t.border}`, borderRadius: 10, color: t.text, fontSize: 15, padding: "12px 14px", marginBottom: 8, outline: "none", fontFamily: "Georgia, serif" }} />
            ))}
            <button onClick={handleStart} style={{ width: "100%", marginTop: 16, background: `linear-gradient(135deg, ${t.rummyAccent}, ${t.rummyAccentLight})`, color: "#0f1117", border: "none", borderRadius: 12, padding: "16px", fontSize: 17, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif" }}>Start Game →</button>
          </div>
        )}

        {phase === "game" && (
          <div>
            <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 10 }}>Who called Cabo?</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              <button onClick={() => setCaboCallerIdx(null)} style={{ borderRadius: 20, border: `2px solid ${caboCallerIdx === null ? t.rummyAccent : t.border}`, padding: "6px 14px", fontSize: 13, cursor: "pointer", fontFamily: "Georgia, serif", background: caboCallerIdx === null ? t.rummyAccent : "transparent", color: caboCallerIdx === null ? "#0f1117" : t.text }}>Nobody</button>
              {names.slice(0, playerCount).map((name, i) => (
                <button key={i} onClick={() => setCaboCallerIdx(i)} style={{ borderRadius: 20, border: `2px solid ${caboCallerIdx === i ? t.rummyAccent : t.border}`, padding: "6px 14px", fontSize: 13, cursor: "pointer", fontFamily: "Georgia, serif", background: caboCallerIdx === i ? t.rummyAccent : "transparent", color: caboCallerIdx === i ? "#0f1117" : t.text }}>{name}</button>
              ))}
            </div>
            {caboCallerIdx !== null && (
              <div style={{ background: t.tipBg, border: `1px solid ${t.tipBorder}`, borderRadius: 10, padding: "10px 14px", fontSize: 13, color: t.tipText, marginBottom: 16 }}>
                💡 If {names[caboCallerIdx]} didn't have the lowest score, +10 will be added automatically.
              </div>
            )}
            <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Enter Scores</div>
            {names.slice(0, playerCount).map((name, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "10px 14px" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, color: t.text }}>{name}{caboCallerIdx === i ? " 📣" : ""}</div>
                  <div style={{ fontSize: 12, color: t.rummyMuted }}>Total: {totalScore(i)}</div>
                </div>
                <input type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" value={inputs[i]} onChange={e => handleInputChange(i, e.target.value.replace(/\D/g, ""))} placeholder="pts" style={{ width: 72, background: t.rummyInputBg, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 16, padding: "8px 10px", outline: "none", textAlign: "center", fontFamily: "Georgia, serif" }} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              {currentRound > 0 && (
                <button onClick={handleBack} style={{ flex: 1, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "15px", fontSize: 15, color: t.textBody, cursor: "pointer", fontFamily: "Georgia, serif" }}>← Back</button>
              )}
              <button onClick={handleSubmitRound} style={{ flex: 3, background: `linear-gradient(135deg, ${t.rummyAccent}, ${t.rummyAccentLight})`, color: "#0f1117", border: "none", borderRadius: 10, padding: "15px", fontSize: 16, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif" }}>Submit Round →</button>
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
                <div style={{ marginTop: 16 }}>
                  <button onClick={() => setPhase("end")} style={{ width: "100%", background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "14px", fontSize: 15, color: t.textBody, cursor: "pointer", fontFamily: "Georgia, serif" }}>End Game & See Results →</button>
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
                      {scores[0]?.map((_, r) => <th key={r} style={{ color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>R{r + 1}</th>)}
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
