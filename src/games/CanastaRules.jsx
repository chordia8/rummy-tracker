import { useState } from "react";

// ─── CANASTA RULES ────────────────────────────────────────────────────────────

const CANASTA_RULES = [
  { title: "Overview", text: "Canasta is a team card game for 4 players (2 teams of 2). Use 2 standard decks + 4 jokers (108 cards total). Your team scores points by making melds — sets of 3+ cards of the same rank — and canastas (melds of 7+ cards). Most points after one or more rounds wins." },
  { title: "The Deal", text: "Each player is dealt 11 cards. The remaining cards form the draw pile (the stock). The top card is flipped to start the discard pile. If it's a wild card or red 3, keep flipping until a natural card appears." },
  { title: "Wild Cards", text: "Jokers and 2s are wild. They can substitute for any natural card in a meld, but a meld can never have more wild cards than natural cards. Wild cards cannot form melds on their own." },
  { title: "Red Threes", text: "If you draw or are dealt a red 3, place it face-up immediately and draw a replacement. Each red 3 is worth 100 points for your team at the end — but if your team hasn't melded anything, they count against you." },
  { title: "Black Threes", text: "Black 3s cannot be melded (except when going out). Discarding a black 3 freezes the discard pile for one turn — the next player cannot pick it up." },
  { title: "On Your Turn", text: "Draw 2 cards from the stock, OR pick up the entire discard pile (with conditions — see Picking Up the Pile). Then meld if you want to. Then discard one card to end your turn." },
  { title: "Picking Up the Pile", text: "You can take the entire discard pile if: (1) the top card is a natural card, (2) you can immediately meld it with 2+ natural cards from your hand, and (3) your team has already made their initial meld. The pile is frozen if it contains a wild card — in that case, you need 2 natural cards matching the top card." },
  { title: "Initial Meld Requirement", text: "Your team must make an initial meld worth a minimum number of points before you can add to existing melds or pick up the pile. The minimum depends on your team's current score: below 0 pts → 15 pts minimum; 0–1499 pts → 50 pts minimum; 1500–2999 pts → 90 pts minimum; 3000+ pts → 120 pts minimum." },
  { title: "Canastas", text: "A canasta is a completed meld of 7 or more cards. Natural canasta (no wilds): worth 500 points. Mixed canasta (with wilds): worth 300 points. You need at least one canasta before your team can go out." },
  { title: "Going Out", text: "To go out, a player must meld or add all their cards, with a final discard (optional). Your team must have at least one canasta. You may ask your partner 'May I go out?' — their answer is binding. Going out earns a 100-point bonus (or 200 if concealed — going out without previously melding anything)." },
  { title: "Scoring", text: "Card values: Joker = 50 pts, 2 = 20 pts, Ace = 20 pts, 8–K = 10 pts, 4–7 = 5 pts, Black 3 = 5 pts. Add the value of all melded cards, plus canasta bonuses and red 3 bonuses. Subtract the value of cards left in your hand. The game ends when a team reaches 5,000 points." },
];

// ─── CANASTA RULES VIEW ───────────────────────────────────────────────────────

export function CanastaRules({ t, onBack }) {
  const [expanded, setExpanded] = useState(() => new Set(CANASTA_RULES.map((_, i) => i)));
  const allExpanded = expanded.size === CANASTA_RULES.length;
  const toggle = (i) => setExpanded(prev => { const s = new Set(prev); s.has(i) ? s.delete(i) : s.add(i); return s; });
  const toggleAll = () => setExpanded(allExpanded ? new Set() : new Set(CANASTA_RULES.map((_, i) => i)));
  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Lora', Georgia, serif" }}>
      <div style={{ background: `linear-gradient(135deg, #1a3a2a, #2d6a4f)`, padding: "20px 24px 28px", textAlign: "center", position: "relative" }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: "36px", marginBottom: "8px" }}>🃏</div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "26px", fontWeight: 900, color: "#fff", margin: "0 0 4px" }}>Canasta</h1>
        <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px" }}>Standard rules reference</div>
      </div>
      <div style={{ padding: "24px 20px", maxWidth: "540px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 4, color: t.textMuted, textTransform: "uppercase" }}>Rules</div>
          <button onClick={toggleAll} style={{ background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 8, color: t.textMuted, fontSize: 12, padding: "6px 14px", cursor: "pointer", fontFamily: "Georgia, serif" }}>
            {allExpanded ? "⊖ Collapse All" : "⊕ Expand All"}
          </button>
        </div>
        {CANASTA_RULES.map((rule, i) => (
          <div key={i} onClick={() => toggle(i)} style={{ background: expanded.has(i) ? t.bgCard : t.bgAlt, border: `2px solid ${expanded.has(i) ? "#2d6a4f" : t.border}`, borderRadius: 14, padding: "16px 20px", marginBottom: 10, cursor: "pointer", transition: "all 0.2s", boxShadow: expanded.has(i) ? t.cardShadow : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ minWidth: 28, height: 28, borderRadius: "50%", background: expanded.has(i) ? "#2d6a4f" : t.border, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, flexShrink: 0 }}>{i + 1}</div>
              <div style={{ flex: 1, fontFamily: "'Playfair Display', Georgia, serif", fontSize: 16, fontWeight: 700, color: t.text }}>{rule.title}</div>
              <div style={{ fontSize: 18, color: t.textMuted, transition: "transform 0.2s", transform: expanded.has(i) ? "rotate(90deg)" : "rotate(0deg)" }}>›</div>
            </div>
            {expanded.has(i) && (
              <div style={{ marginTop: 12, fontSize: 14, color: t.textBody, lineHeight: 1.65, animation: "fadeIn 0.2s ease" }}>{rule.text}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
