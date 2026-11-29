// ─── HOME SCREEN ──────────────────────────────────────────────────────────────

export function HomeScreen({ t, onNavigate }) {
  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Lora', Georgia, serif", display: "flex", flexDirection: "column" }}>
      <div style={{ background: t.headerGrad, padding: "56px 24px 48px", textAlign: "center" }}>
        <div style={{ fontSize: 14, letterSpacing: 5, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", marginBottom: 10 }}>Welcome</div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "36px", fontWeight: 900, color: "#fff", margin: "0 0 10px", textShadow: "0 2px 12px rgba(0,0,0,0.2)" }}>Aadesh's App</h1>
        <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "15px", margin: 0 }}>Recipes & Games, all in one place</p>
      </div>
      <div style={{ flex: 1, padding: "32px 20px", maxWidth: "540px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <div style={{ fontSize: 11, letterSpacing: 4, color: t.textMuted, textTransform: "uppercase", marginBottom: 20 }}>What are we doing?</div>
        <div onClick={() => onNavigate("recipes")} style={{ background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "20px", padding: "28px 24px", marginBottom: "16px", cursor: "pointer", transition: "all 0.2s", boxShadow: t.cardShadow }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <div style={{ width: 64, height: 64, borderRadius: "16px", background: t.headerGrad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px", flexShrink: 0 }}>🍳</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "4px" }}>Recipes</div>
              <div style={{ fontSize: "13px", color: t.textMuted, lineHeight: 1.4 }}>Step-by-step cooking with timers</div>
              <div style={{ marginTop: "10px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🥔 Gnocchi</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🥗 Tempeh Bowl</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🥪 Panini</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🌯 Enchiladas</span>
              </div>
            </div>
            <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
          </div>
        </div>
        <div onClick={() => onNavigate("games")} style={{ background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "20px", padding: "28px 24px", cursor: "pointer", transition: "all 0.2s", boxShadow: t.cardShadow }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <div style={{ width: 64, height: 64, borderRadius: "16px", background: `linear-gradient(135deg, #3d2b1a, #6b4c2a)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px", flexShrink: 0 }}>🃏</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "4px" }}>Games</div>
              <div style={{ fontSize: "13px", color: t.textMuted, lineHeight: 1.4 }}>Score trackers for game night</div>
              <div style={{ marginTop: "10px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🂡 Liverpool Rummy</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🃟 Cabo</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🃏 Canasta</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🎴 Judgement</span>
              </div>
            </div>
            <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
          </div>
        </div>
      </div>
    </div>
  );
}
