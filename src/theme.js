// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
// "Card stock": white playing-card surfaces on a grey table, black and card-red
// ink, card-back blue for actions. Dark mode is the night table: green-black
// felt with dark cards. Every component takes `t` (one of these) as a prop.

export const THEMES = {
  light: {
    mode: "light",
    table: "#ECECE7",      // page background
    card: "#FFFFFF",       // surfaces (lists, cards, sheets)
    sunk: "#F4F4F0",       // inputs, insets, table headers
    ink: "#18191D",        // primary text
    body: "#3A3C43",       // long-form text
    muted: "#5F626A",      // secondary text (≥4.5:1 on card and table)
    line: "#DCDDD6",       // hairlines inside surfaces
    lineStrong: "#C2C3BB", // input and button outlines
    red: "#C4202F",        // card red: hearts/diamonds, negative scores, destructive
    redSoft: "#FBE8E9",
    blue: "#1F4FB5",       // card-back blue: primary actions, selection, focus
    blueSoft: "#E6ECF9",
    onBlue: "#FFFFFF",
    green: "#16794B",      // hit, success, live
    greenSoft: "#E2F2E9",
    inkFill: "#18191D",    // filled chips (done rounds, running-timer bar)
    onInkFill: "#FFFFFF",
    scrim: "rgba(16,18,20,0.42)",
    sheetShadow: "0 -8px 32px rgba(16,18,20,0.16)",
  },
  dark: {
    mode: "dark",
    table: "#0D1411",
    card: "#161F1B",
    sunk: "#101815",
    ink: "#EDEEE8",
    body: "#CBCEC6",
    muted: "#949C95",
    line: "#26312C",
    lineStrong: "#3A4842",
    red: "#F2676E",
    redSoft: "#3A1D21",
    blue: "#86A8FF",
    blueSoft: "#1C2A47",
    onBlue: "#0B1220",
    green: "#5CC98F",
    greenSoft: "#15322A",
    inkFill: "#EDEEE8",
    onInkFill: "#0D1411",
    scrim: "rgba(0,0,0,0.6)",
    sheetShadow: "0 -8px 32px rgba(0,0,0,0.5)",
  },
};

// One family, two voices: Archivo at normal width for reading, condensed and
// heavy for titles and every number (like the index in a card's corner).
export const FONT = "'Archivo', -apple-system, BlinkMacSystemFont, system-ui, sans-serif";

export const display = (size, weight = 800) => ({
  fontFamily: FONT,
  fontStretch: "72%",
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1.02,
  letterSpacing: "-0.01em",
  fontVariantNumeric: "tabular-nums",
});

export const num = { fontVariantNumeric: "tabular-nums" };

export const RADIUS = { card: 14, button: 10, input: 8, chip: 6 };

// Signed score with a true minus sign: +20, −10, 0
export const signed = v => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");

// Suits printed in red ink.
export const SUIT_RED = { heart: true, diamond: true };

// Text and score inputs (16px so iOS doesn't zoom).

export const inputStyle = t => ({
  height: 44, padding: "0 12px", background: t.sunk, border: `1px solid ${t.lineStrong}`, borderRadius: RADIUS.input,
  color: t.ink, fontSize: 16, fontFamily: FONT, outline: "none", minWidth: 0, width: "100%", boxSizing: "border-box",
});

export const scoreInputStyle = t => ({
  ...inputStyle(t), width: 64, flex: "0 0 64px", padding: "0 4px", textAlign: "center", ...display(22, 750), height: 44,
});
