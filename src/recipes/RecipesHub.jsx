// ─── RECIPES HUB ─────────────────────────────────────────────────────────────

export function RecipesHub({ t, onBack, onSelectRecipe }) {
  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Lora', Georgia, serif" }}>
      <div style={{ background: t.headerGrad, padding: "20px 24px 28px", textAlign: "center", position: "relative" }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: "36px", marginBottom: "8px" }}>🍳</div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "26px", fontWeight: 900, color: "#fff", margin: "0 0 4px" }}>Recipes</h1>
        <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px" }}>Pick something to cook</div>
      </div>
      <div style={{ padding: "24px 20px", maxWidth: "540px", margin: "0 auto" }}>
        <div style={{ fontSize: 11, letterSpacing: 4, color: t.textMuted, textTransform: "uppercase", marginBottom: 16 }}>Available</div>
        <div onClick={() => onSelectRecipe("gnocchi")} style={{ background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🥔</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Crispy Gnocchi</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>~30 min · 2 servings · ~35g protein</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectRecipe("tempeh-bowl")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🥗</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Tempeh Grain Bowl</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>~50 min · 2 servings · ~40g protein</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectRecipe("panini")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🥪</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Veggie Amul Panini</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>~20 min · 1 serving · ~15g protein</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectRecipe("enchiladas")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🌯</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Bean & Cheese Enchiladas</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>~35 min · 2–4 servings · ~20g protein</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
      </div>
    </div>
  );
}
