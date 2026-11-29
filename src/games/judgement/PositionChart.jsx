import { useState, useRef, useLayoutEffect } from "react";
import { THEMES } from "../../theme";

// ─── JUDGEMENT POSITION CHART (viewer) ────────────────────────────────────────
// Bump chart of every player's position after each round. Colors are the
// data-viz reference palette, validated on this app's light (#fffbf5) and dark
// (#1a1f2e) cards. Players 9–15 reuse the 8 hues with dashed lines. Color
// follows the player's seat, never their rank, so it never changes mid-game.

const POSITION_COLORS = {
  light: ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#6250d6", "#e34948"],
  dark:  ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181", "#0ca30c", "#9085e9", "#e66767"],
};

// For each round played: running totals, the display order (ties broken by who
// was ahead the round before, so tied lines sit in neighbouring rows instead of
// overlapping), each player's row slot, and their shared T-rank.
function judgementPositions(scores) {
  const n = scores.length;
  const played = scores[0]?.length || 0;
  const cum = Array(n).fill(0);
  let prevOrder = scores.map((_, i) => i);
  const byRound = [];
  for (let r = 0; r < played; r++) {
    for (let p = 0; p < n; p++) cum[p] += scores[p][r] ?? 0;
    const prevSlot = [];
    prevOrder.forEach((p, k) => { prevSlot[p] = k; });
    const order = [...prevOrder].sort((a, b) => (cum[b] - cum[a]) || (prevSlot[a] - prevSlot[b]));
    const slot = [];
    order.forEach((p, k) => { slot[p] = k; });
    const totals = [...cum];
    const rank = totals.map(v => 1 + totals.filter(w => w > v).length);
    const tied = totals.map(v => totals.filter(w => w === v).length > 1);
    byRound.push({ slot, totals, rank, tied });
    prevOrder = order;
  }
  return byRound;
}

function useElementWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  // Measure right away (before paint), then follow resizes/rotation.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(Math.round(el.getBoundingClientRect().width));
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

export function JudgementPositionChart({ t, names, scores, totalRounds }) {
  const [boxRef, width] = useElementWidth();
  const [focus, setFocus] = useState(null); // highlighted player index
  const [scrub, setScrub] = useState(null); // round index being replayed; null = latest
  const scrubBeforeDrag = useRef(null);

  const palette = POSITION_COLORS[t === THEMES.dark ? "dark" : "light"];
  const colorOf = p => palette[p % palette.length];
  const dashOf = p => (p >= palette.length ? "5 3" : undefined);
  const fmt = v => (v > 0 ? `+${v}` : `${v}`);

  const byRound = judgementPositions(scores);
  const played = byRound.length;
  const n = names.length;
  const view = scrub !== null && scrub < played ? scrub : played - 1;
  const at = byRound[view];

  // Geometry: the legend column and the plot share the same row grid, so row k
  // on the left is whoever sits in position k at the round being viewed.
  const rowH = n <= 6 ? 30 : n <= 10 ? 26 : 22;
  const padT = 18;
  const padB = 22;
  const H = padT + n * rowH + padB;
  const legendW = Math.round(Math.min(160, Math.max(116, width * 0.4)));
  const plotW = Math.max(60, width - legendW);
  const x0 = 10;
  const x1 = plotW - 10;
  const span = Math.max(1, (totalRounds || played) - 1, played - 1);
  const xAt = r => x0 + (r / span) * (x1 - x0);
  const yAt = slot => padT + slot * rowH + rowH / 2;

  const pathFor = p => byRound.map((rd, r) => {
    const x = xAt(r);
    const y = yAt(rd.slot[p]);
    if (r === 0) return `M${x},${y}`;
    const px = xAt(r - 1);
    const py = yAt(byRound[r - 1].slot[p]);
    const mx = (px + x) / 2;
    return `C${mx},${py} ${mx},${y} ${x},${y}`;
  }).join(" ");

  const roundFromEvent = e => {
    const rect = e.currentTarget.getBoundingClientRect();
    const r = Math.round(((e.clientX - rect.left - x0) / (x1 - x0)) * span);
    return Math.max(0, Math.min(played - 1, r));
  };

  const tickEvery = [1, 2, 5, 10].find(s => ((x1 - x0) / span) * s >= 22) || 10;
  const drawOrder = names.map((_, p) => p).sort((a, b) => (a === focus) - (b === focus));
  const lastX = xAt(played - 1);

  return (
    <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", padding: "12px 10px 8px", marginBottom: "20px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", padding: "0 4px 6px", minHeight: "24px" }}>
        <div style={{ fontSize: "12px", color: t.rummyMuted, textAlign: "left", minWidth: 0 }}>
          {scrub === null && focus === null && "Tap a name to highlight · drag across to replay"}
          {scrub !== null && `Round ${view + 1}`}
          {scrub !== null && focus !== null && focus < n && " · "}
          {focus !== null && focus < n && (
            <span>
              <span style={{ color: t.text, fontWeight: 700 }}>{names[focus]}</span>
              {` ${at.tied[focus] ? "T" : "#"}${at.rank[focus]} · ${fmt(at.totals[focus])}`}
            </span>
          )}
        </div>
        {scrub !== null && (
          <button onClick={() => setScrub(null)} style={{ background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", color: t.text, fontSize: "12px", fontWeight: 700, padding: "3px 10px", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}>Back to now ✕</button>
        )}
      </div>
      <div ref={boxRef} style={{ display: "flex", width: "100%" }}>
        {width > 0 && (
          <>
            {/* Legend: one row per position at the round being viewed */}
            <div style={{ position: "relative", width: legendW, height: H, flexShrink: 0 }}>
              {names.map((name, p) => {
                const focused = focus === p;
                return (
                  <div key={p} onClick={() => setFocus(f => (f === p ? null : p))}
                    style={{ position: "absolute", left: 0, right: 0, top: padT + at.slot[p] * rowH, height: rowH, display: "flex", alignItems: "center", gap: "6px", padding: "0 4px 0 0", borderRadius: "6px", cursor: "pointer", background: focused ? t.rummyBg : "transparent", opacity: focus !== null && !focused ? 0.4 : 1, transition: "top 240ms ease, opacity 150ms" }}>
                    <span style={{ width: "20px", flexShrink: 0, textAlign: "right", fontSize: "11px", fontWeight: 700, color: t.rummyMuted, fontVariantNumeric: "tabular-nums" }}>{at.tied[p] ? `T${at.rank[p]}` : at.rank[p]}</span>
                    <svg width="16" height="8" aria-hidden="true" style={{ flexShrink: 0 }}>
                      <line x1="1.5" y1="4" x2="14.5" y2="4" stroke={colorOf(p)} strokeWidth="3" strokeLinecap="round" strokeDasharray={dashOf(p) ? "3 3" : undefined} />
                    </svg>
                    <span style={{ flex: 1, minWidth: 0, textAlign: "left", fontSize: "13px", fontWeight: focused ? 800 : 600, color: t.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
                    {scrub !== null && (
                      <span style={{ flexShrink: 0, fontSize: "11px", color: t.rummyMuted, fontVariantNumeric: "tabular-nums" }}>{fmt(at.totals[p])}</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Plot: drag (or hover with a mouse) to replay any round */}
            <svg width={plotW} height={H} role="img" aria-label="Each player's position after every round"
              style={{ display: "block", touchAction: "pan-y", cursor: "crosshair", userSelect: "none", WebkitUserSelect: "none" }}
              onPointerDown={e => {
                scrubBeforeDrag.current = scrub;
                setScrub(roundFromEvent(e));
                try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* keep scrubbing without capture */ }
              }}
              onPointerMove={e => { if (e.pointerType === "mouse" || e.buttons) setScrub(roundFromEvent(e)); }}
              onPointerCancel={() => setScrub(scrubBeforeDrag.current) /* page scrolled instead: undo */}
              onPointerLeave={e => { if (e.pointerType === "mouse") setScrub(null); }}>
              {names.map((_, k) => (
                <line key={k} x1={x0} x2={x1} y1={yAt(k)} y2={yAt(k)} stroke={t.rummyTableBorder} strokeWidth="1" />
              ))}
              {Array.from({ length: span + 1 }, (_, r) => r).filter(r => (r + 1) % tickEvery === 0 || (r === 0 && tickEvery >= 3)).map(r => (
                <text key={r} x={xAt(r)} y={H - 6} textAnchor="middle" fontSize="10" fill={t.rummyMuted} opacity={r < played ? 1 : 0.45} style={{ fontVariantNumeric: "tabular-nums" }}>{r + 1}</text>
              ))}
              {scrub !== null && (
                <g>
                  <line x1={xAt(view)} x2={xAt(view)} y1={padT - 4} y2={padT + n * rowH} stroke={t.rummyMuted} strokeWidth="1" />
                  <text x={Math.min(Math.max(xAt(view), 12), plotW - 12)} y={11} textAnchor="middle" fontSize="10" fontWeight="700" fill={t.text}>R{view + 1}</text>
                </g>
              )}
              {drawOrder.map(p => (
                <path key={p} d={pathFor(p)} fill="none" stroke={colorOf(p)} strokeWidth={focus === p ? 3.5 : 2} strokeDasharray={dashOf(p)} strokeLinecap="round" strokeLinejoin="round" opacity={focus !== null && focus !== p ? 0.15 : 1} />
              ))}
              {drawOrder.map(p => (
                <circle key={p} cx={lastX} cy={yAt(byRound[played - 1].slot[p])} r="4.5" fill={colorOf(p)} stroke={t.rummyCard} strokeWidth="2" opacity={focus !== null && focus !== p ? 0.15 : 1} />
              ))}
              {scrub !== null && view !== played - 1 && drawOrder.map(p => (
                <circle key={`s${p}`} cx={xAt(view)} cy={yAt(at.slot[p])} r="3.5" fill={colorOf(p)} stroke={t.rummyCard} strokeWidth="1.5" opacity={focus !== null && focus !== p ? 0.15 : 1} />
              ))}
            </svg>
          </>
        )}
      </div>
    </div>
  );
}
