// ─── GAMES HUB ────────────────────────────────────────────────────────────────

export function GamesHub({ t, onBack, onSelectGame }) {
  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Lora', Georgia, serif" }}>
      <div style={{ background: `linear-gradient(135deg, #3d2b1a, #6b4c2a)`, padding: "20px 24px 28px", textAlign: "center", position: "relative" }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: "36px", marginBottom: "8px" }}>🃏</div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "26px", fontWeight: 900, color: "#fff", margin: "0 0 4px" }}>Games</h1>
        <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px" }}>Pick a game to play</div>
      </div>
      <div style={{ padding: "24px 20px", maxWidth: "540px", margin: "0 auto" }}>
        <div style={{ fontSize: 11, letterSpacing: 4, color: t.textMuted, textTransform: "uppercase", marginBottom: 16 }}>Available</div>
        <div onClick={() => onSelectGame("rummy")} style={{ background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🂡</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Liverpool Rummy</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>2–8 players · Score tracker</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectGame("cabo")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🃟</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Cabo</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>2–8 players · Score tracker</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectGame("canasta")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🃏</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Canasta</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>4 players · Rules reference</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectGame("judgement")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🎴</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Judgement</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>11 players · Score tracker</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
      </div>
    </div>
  );
}
