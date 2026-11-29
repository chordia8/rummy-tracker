// ─── SHARED UI ───────────────────────────────────────────────────────────────
// Icons, suit pips, the mini playing card, headers, buttons, lists, pickers and
// bottom sheets. Colors come from `t` (see theme.js); global CSS in index.css
// reads the same tokens as CSS variables for dividers, focus and press states.

import { FONT, RADIUS, display } from "./theme";
import { useThemeToggle } from "./themeContext";

// ── Icons: 24px grid, 1.8 stroke, currentColor ──

const ICONS = {
  back: "M15 5l-7 7 7 7",
  chevron: "M9 5l7 7-7 7",
  down: "M6 9l6 6 6-6",
  up: "M6 15l6-6 6 6",
  rules: "M12 6.5C10.4 5.1 8 4.5 4 4.5v14c4 0 6.4.6 8 2 1.6-1.4 4-2 8-2v-14c-4 0-6.4.6-8 2zM12 6.5v14",
  restart: "M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4",
  pencil: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  flag: "M5.5 21V4M5.5 4.5h12l-2.5 4 2.5 4h-12",
  share: "M12 3.5v11M8 7.5l4-4 4 4M7 11H5.5v9.5h13V11H17",
  trash: "M4 7h16M9.5 7V4.5h5V7M6 7l1 13.5h10L18 7M10 11v6M14 11v6",
  star: "M12 3.8l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z",
  timer: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 2M9.5 2.5h5",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  plus: "M12 5.5v13M5.5 12h13",
  minus: "M5.5 12h13",
  sun: "M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4",
  moon: "M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1z",
  list: "M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01",
  expand: "M8 9.5l4-4 4 4M8 14.5l4 4 4-4",
  collapse: "M8 5.5l4 4 4-4M8 18.5l4-4 4 4",
  tip: "M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1v.1h5v-.1c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3z",
  pause: "M9 5.5v13M15 5.5v13",
  resume: "M9 14.5l-4.5-4.5L9 5.5M4.5 10h10a5.5 5.5 0 0 1 0 11H12",
  gather: "M9 3.5h6v3H9zM7.5 5H5.5v16h13V5h-2M8.5 13l2.5 2.5 4.5-5",
  live: "M12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM8.3 8.3a5.2 5.2 0 0 0 0 7.4M15.7 8.3a5.2 5.2 0 0 1 0 7.4M5.3 5.3a9.5 9.5 0 0 0 0 13.4M18.7 5.3a9.5 9.5 0 0 1 0 13.4",
  copy: "M8.5 8.5h11v11h-11zM15.5 8.5v-4h-11v11h4",
};

export function Icon({ name, size = 20, stroke = 1.8, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      style={{ flexShrink: 0, display: "block", ...style }}>
      <path d={ICONS[name]} />
    </svg>
  );
}

// ── Suit pips (filled). SVG, because iOS turns ♥ ♦ text into emoji. ──

const PIPS = {
  spade: <path d="M12 2.5S4 8.7 4 13.8a4 4 0 0 0 7 2.7v.7L9.6 21.5h4.8L13 17.2v-.7a4 4 0 0 0 7-2.7c0-5.1-8-11.3-8-11.3z" />,
  heart: <path d="M12 21s-8.5-5.4-8.5-11.2A4.6 4.6 0 0 1 12 7.1a4.6 4.6 0 0 1 8.5 2.7C20.5 15.6 12 21 12 21z" />,
  diamond: <path d="M12 2l7.5 10L12 22 4.5 12z" />,
  club: <><circle cx="12" cy="7.2" r="4.2" /><circle cx="7" cy="13.6" r="4.2" /><circle cx="17" cy="13.6" r="4.2" /><path d="M10.9 13h2.2l1.4 8.5h-5z" /></>,
};
export const SUIT_RED = { heart: true, diamond: true };

export function Pip({ suit, size = 14, color, style }) {
  if (suit === "none") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2.4" aria-hidden="true" style={{ display: "block", flexShrink: 0, ...style }}>
        <circle cx="12" cy="12" r="8" /><path d="M6.5 17.5l11-11" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color || "currentColor"} aria-hidden="true" style={{ display: "block", flexShrink: 0, ...style }}>
      {PIPS[suit]}
    </svg>
  );
}

// ── Mini playing card: an index (letter or number) over a pip, like a card's
// corner. `state`: "plain" | "active" (blue outline) | "done" (filled ink) | "faint".
export function MiniCard({ t, index, suit, sub, w = 34, state = "plain", style }) {
  const h = Math.round(w * 1.38);
  const red = SUIT_RED[suit];
  const done = state === "done";
  const active = state === "active";
  const inkColor = done ? t.onInkFill : active ? t.blue : state === "faint" ? t.muted : red ? t.red : t.ink;
  return (
    <div aria-hidden="true" style={{
      width: w, height: h, flexShrink: 0, boxSizing: "border-box",
      borderRadius: Math.max(4, Math.round(w * 0.16)),
      background: done ? t.inkFill : t.card,
      border: active ? `2px solid ${t.blue}` : `1px solid ${done ? t.inkFill : state === "faint" ? t.line : t.lineStrong}`,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: Math.round(w * 0.04),
      color: inkColor, ...style,
    }}>
      {index !== undefined && <span style={{ ...display(Math.round(w * 0.5)), color: inkColor, lineHeight: 0.9 }}>{index}</span>}
      {suit && <Pip suit={suit} size={Math.round(w * 0.36)} color={inkColor} />}
      {sub && <span style={{ fontSize: Math.max(8, Math.round(w * 0.26)), fontWeight: 600, lineHeight: 1, color: done ? t.onInkFill : t.muted }}>{sub}</span>}
    </div>
  );
}

// ── Page frame ──

export function Screen({ t, children, style }) {
  return (
    <div style={{ minHeight: "100dvh", background: t.table, color: t.ink, fontFamily: FONT, paddingBottom: "calc(48px + env(safe-area-inset-bottom))", textAlign: "left", ...style }}>
      {children}
    </div>
  );
}

export function Content({ children, style }) {
  return <main style={{ maxWidth: 560, margin: "0 auto", padding: "16px 16px 0", ...style }}>{children}</main>;
}

export function IconButton({ t, icon, label, onClick, style }) {
  return (
    <button type="button" className="press" onClick={onClick} aria-label={label} title={label} style={{
      width: 40, height: 40, borderRadius: RADIUS.button, border: "none", background: "transparent",
      color: t.ink, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0, flexShrink: 0, ...style,
    }}>
      <Icon name={icon} size={22} />
    </button>
  );
}

export function ThemeToggle({ t }) {
  const { dark, toggle } = useThemeToggle();
  return <IconButton t={t} icon={dark ? "sun" : "moon"} label={dark ? "Light mode" : "Dark mode"} onClick={toggle} />;
}

// Sticky header: back, title + subtitle, optional right slot, theme switch.
// `children` renders under it (the action row on game screens).
export function TopBar({ t, onBack, title, subtitle, right, children, sticky = true }) {
  return (
    <header style={{ position: sticky ? "sticky" : "relative", top: 0, zIndex: 30, background: t.table, borderBottom: `1px solid ${t.line}`, paddingTop: "env(safe-area-inset-top)" }}>
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "8px 8px 8px", display: "flex", alignItems: "center", gap: 4, minHeight: 56 }}>
        {onBack ? <IconButton t={t} icon="back" label="Back" onClick={onBack} /> : <span style={{ width: 8 }} />}
        <div style={{ flex: 1, minWidth: 0 }}>
          {title && <div style={{ fontSize: 17, fontWeight: 650, color: t.ink, lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</div>}
          {subtitle && <div style={{ fontSize: 13, color: t.muted, lineHeight: 1.3, marginTop: 1, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>{subtitle}</div>}
        </div>
        {right}
        <ThemeToggle t={t} />
      </div>
      {children && <div style={{ maxWidth: 560, margin: "0 auto", padding: "0 16px 12px" }}>{children}</div>}
    </header>
  );
}

// Equal-width row of header actions (Rules / Live / Restart …).
export function ActionRow({ children }) {
  return <div style={{ display: "flex", gap: 8 }}>{children}</div>;
}

// ── Buttons ──

export function Button({ t, variant = "secondary", size = "md", icon, children, style, active, ...props }) {
  const v = {
    primary: { background: t.blue, color: t.onBlue, border: `1px solid ${t.blue}` },
    secondary: { background: t.card, color: t.ink, border: `1px solid ${t.lineStrong}` },
    danger: { background: t.card, color: t.red, border: `1px solid ${t.lineStrong}` },
    dangerSolid: { background: t.red, color: t.mode === "dark" ? t.table : "#FFFFFF", border: `1px solid ${t.red}` },
    quiet: { background: "transparent", color: t.ink, border: "1px solid transparent" },
  }[variant];
  const s = size === "sm"
    ? { height: 36, fontSize: 14, padding: "0 12px", gap: 6 }
    : { height: 48, fontSize: 16, padding: "0 18px", gap: 8 };
  return (
    <button type="button" className="press" {...props} style={{
      ...v, ...s, borderRadius: RADIUS.button, fontFamily: FONT, fontWeight: 600,
      display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: props.disabled ? "default" : "pointer",
      opacity: props.disabled ? 0.55 : 1, whiteSpace: "nowrap", minWidth: 0,
      ...(active ? { background: t.blueSoft, color: t.blue, borderColor: t.blue } : null),
      ...style,
    }}>
      {icon && <Icon name={icon} size={size === "sm" ? 18 : 20} />}
      {children}
    </button>
  );
}

// ── Lists ──

// One surface holding rows separated by hairlines (global CSS draws the lines).
export function Group({ t, children, style }) {
  return <div className="group" style={{ background: t.card, border: `1px solid ${t.line}`, borderRadius: RADIUS.card, overflow: "hidden", ...style }}>{children}</div>;
}

export function Row({ children, onClick, style, ...props }) {
  return (
    <div className={`row${onClick ? " press-row" : ""}`} onClick={onClick} role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(e); } } : undefined}
      {...props}
      style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", minHeight: 52, cursor: onClick ? "pointer" : undefined, ...style }}>
      {children}
    </div>
  );
}

export function SectionTitle({ t, children, right, style }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, margin: "28px 2px 10px", ...style }}>
      <h2 style={{ margin: 0, fontSize: 15, fontWeight: 650, color: t.ink, letterSpacing: 0 }}>{children}</h2>
      {right && <div style={{ fontSize: 13, color: t.muted, textAlign: "right" }}>{right}</div>}
    </div>
  );
}

// ── Pickers ──

// Numbers on little portrait cards (player count, hand size).
export function NumberPicker({ t, values, value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
      {values.map(n => {
        const on = n === value;
        return (
          <button key={n} type="button" role="radio" aria-checked={on} className="press" onClick={() => onChange(n)} style={{
            width: 41, height: 52, borderRadius: 7, cursor: "pointer", padding: 0,
            border: `1px solid ${on ? t.blue : t.lineStrong}`, background: on ? t.blue : t.card,
            color: on ? t.onBlue : t.ink, ...display(22, 750),
          }}>{n}</button>
        );
      })}
    </div>
  );
}

export function Segmented({ t, options, value, onChange, label, style }) {
  return (
    <div role="radiogroup" aria-label={label} style={{ display: "flex", background: t.sunk, border: `1px solid ${t.line}`, borderRadius: RADIUS.button, padding: 3, gap: 3, ...style }}>
      {options.map(o => {
        const on = o.value === value;
        return (
          <button key={String(o.value)} type="button" role="radio" aria-checked={on} className="press" onClick={() => onChange(o.value)} style={{
            flex: 1, minWidth: 0, height: 36, borderRadius: 7, cursor: "pointer", fontFamily: FONT, fontSize: 14, fontWeight: 600,
            border: on ? `1px solid ${t.lineStrong}` : "1px solid transparent", background: on ? t.card : "transparent",
            color: on ? (o.color || t.ink) : t.muted, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "0 6px",
          }}>{o.icon && <Icon name={o.icon} size={17} />}{o.label}</button>
        );
      })}
    </div>
  );
}

// ── Inputs ──

export const inputStyle = t => ({
  height: 44, padding: "0 12px", background: t.sunk, border: `1px solid ${t.lineStrong}`, borderRadius: RADIUS.input,
  color: t.ink, fontSize: 16, fontFamily: FONT, outline: "none", minWidth: 0, width: "100%", boxSizing: "border-box",
});

export const scoreInputStyle = t => ({
  ...inputStyle(t), width: 64, flex: "0 0 64px", padding: "0 4px", textAlign: "center", ...display(22, 750), height: 44,
});

// ── Bottom sheet (confirms, share, edit names) ──

export function Sheet({ t, onClose, children, label }) {
  return (
    <div className="sheet-scrim" onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 100, background: t.scrim, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div role="dialog" aria-modal="true" aria-label={label} className="sheet" onClick={e => e.stopPropagation()} style={{
        background: t.card, color: t.ink, width: "100%", maxWidth: 560, maxHeight: "88dvh", display: "flex", flexDirection: "column",
        borderRadius: "20px 20px 0 0", boxShadow: t.sheetShadow, fontFamily: FONT, textAlign: "left",
        padding: "8px 20px calc(20px + env(safe-area-inset-bottom))",
      }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: t.lineStrong, margin: "0 auto 16px" }} />
        {children}
      </div>
    </div>
  );
}

export function SheetTitle({ t, children, sub }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ ...display(30), color: t.ink }}>{children}</div>
      {sub && <div style={{ fontSize: 15, color: t.muted, marginTop: 8, lineHeight: 1.45 }}>{sub}</div>}
    </div>
  );
}

export function ConfirmSheet({ t, title, body, confirmLabel, tone = "danger", onConfirm, onCancel }) {
  return (
    <Sheet t={t} onClose={onCancel} label={title}>
      <SheetTitle t={t} sub={body}>{title}</SheetTitle>
      <div style={{ display: "flex", gap: 10 }}>
        <Button t={t} onClick={onCancel} style={{ flex: 1 }}>Cancel</Button>
        <Button t={t} variant={tone === "danger" ? "dangerSolid" : "primary"} onClick={onConfirm} style={{ flex: 1 }}>{confirmLabel}</Button>
      </div>
    </Sheet>
  );
}

// ── Small bits ──

export function Dot({ color, size = 8 }) {
  return <span aria-hidden="true" style={{ width: size, height: size, borderRadius: "50%", background: color, display: "inline-block", flexShrink: 0 }} />;
}

// Inline rules panel shown under a game header.
export function RulesPanel({ t, rules, onClose, renderText }) {
  return (
    <Group t={t} style={{ marginBottom: 16 }}>
      {rules.map(r => (
        <div key={r.title} className="row" style={{ padding: "12px 16px" }}>
          <div style={{ fontSize: 15, fontWeight: 650, color: t.ink, marginBottom: 3 }}>{r.title}</div>
          <div style={{ fontSize: 15, color: t.body, lineHeight: 1.5 }}>{renderText ? renderText(r) : r.text}</div>
        </div>
      ))}
      <div className="row" style={{ padding: 8 }}>
        <Button t={t} variant="quiet" size="sm" icon="up" onClick={onClose} style={{ color: t.muted }}>Hide rules</Button>
      </div>
    </Group>
  );
}
