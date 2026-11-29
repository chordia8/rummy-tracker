import { useState } from "react";
import { liveLink, judgementBidFromScore } from "./logic";

export function JudgementRankBadge({ rank, tied, t }) {
  const medal = ["🥇", "🥈", "🥉"][rank - 1];
  const label = tied ? `T${rank}` : `${rank}.`;
  if (!medal) return <span style={{ fontSize: "16px", fontWeight: 700, color: t.rummyMuted }}>{label}</span>;
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
      <span style={{ fontSize: rank === 1 ? "26px" : "20px" }}>{medal}</span>
      {tied && <span style={{ fontSize: "10px", fontWeight: 800, color: t.rummyMuted, marginTop: "3px" }}>{label}</span>}
    </span>
  );
}

// "7 bid / 9 available": gold when exact, red when over, muted when under.
export function JudgementBidCount({ total, tricks, t }) {
  const color = total === tricks ? t.rummyAccent : total > tricks ? t.rummyDanger : t.rummyMuted;
  return <span><span style={{ color, fontWeight: 700 }}>{total} bid</span> / {tricks} available</span>;
}

export function LiveShareModal({ t, id, status, onClose, onStop }) {
  const [copied, setCopied] = useState(false);
  const link = liveLink(id);
  const canShare = typeof navigator.share === "function";
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", link);
    }
  };
  const shareLink = async () => {
    try { await navigator.share({ title: "Judgement live scores", url: link }); } catch { /* share sheet closed */ }
  };
  const statusLine = {
    idle: { color: t.rummyMuted, text: "Connecting…" },
    sending: { color: t.rummyMuted, text: "Sending latest scores…" },
    ok: { color: t.successBorder, text: "● Live · viewers are up to date" },
    error: { color: t.rummyDanger, text: "Can't reach the live server. Retrying…" },
  }[status] || { color: t.rummyMuted, text: "" };
  const btn = { flex: 1, padding: "12px", borderRadius: "12px", fontSize: "15px", fontFamily: "inherit", cursor: "pointer" };
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: t.rummyCard, borderRadius: "20px", padding: "28px 24px", maxWidth: "380px", width: "100%", textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
        <div style={{ fontSize: "32px", marginBottom: "12px" }}>📡</div>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "8px" }}>Live Scores</div>
        <div style={{ color: t.rummyMuted, fontSize: "14px", marginBottom: "16px", lineHeight: 1.45 }}>Send this link to the table. Anyone who opens it sees the scoreboard update after every round.</div>
        <div style={{ background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "10px", padding: "10px 12px", fontSize: "13px", color: t.text, wordBreak: "break-all", userSelect: "all", WebkitUserSelect: "all", marginBottom: "10px" }}>{link}</div>
        <div style={{ fontSize: "12px", fontWeight: 700, color: statusLine.color, marginBottom: "18px" }}>{statusLine.text}</div>
        <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
          {canShare && <button onClick={shareLink} style={{ ...btn, background: t.rummyAccent, border: "none", color: "#fff", fontWeight: 700 }}>Share…</button>}
          <button onClick={copyLink} style={{ ...btn, background: canShare ? t.rummyBg : t.rummyAccent, border: canShare ? `1px solid ${t.rummyTableBorder}` : "none", color: canShare ? t.text : "#fff", fontWeight: 700 }}>{copied ? "Copied ✓" : "Copy Link"}</button>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={onStop} style={{ ...btn, background: "none", border: "none", color: t.rummyDanger, fontSize: "13px" }}>Stop sharing</button>
          <button onClick={onClose} style={{ ...btn, background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, color: t.text }}>Done</button>
        </div>
      </div>
    </div>
  );
}

// Rename players mid-game. Only names change: scores, bids and the round in
// progress are untouched. Tapping outside doesn't close it, so edits aren't lost.
export function JudgementNamesModal({ t, names, onSave, onClose }) {
  const [draft, setDraft] = useState(names);
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ background: t.rummyCard, borderRadius: "20px", padding: "24px 20px 20px", maxWidth: "380px", width: "100%", maxHeight: "85vh", display: "flex", flexDirection: "column", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "4px", textAlign: "center" }}>Edit Names</div>
        <div style={{ color: t.rummyMuted, fontSize: "13px", marginBottom: "16px", textAlign: "center" }}>Scores and this round's bids stay as they are.</div>
        <div style={{ overflowY: "auto", flex: 1, minHeight: 0, margin: "0 -4px", padding: "0 4px" }}>
          {draft.map((name, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: t.rummyAccent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 700, color: "#fff", flexShrink: 0 }}>{i + 1}</div>
              <input type="search" value={name} placeholder={`Player ${i + 1}`} autoComplete="off" autoCorrect="off" spellCheck={false}
                onChange={e => { const v = e.target.value; setDraft(d => d.map((x, j) => (j === i ? v : x))); }}
                style={{ flex: 1, minWidth: 0, padding: "10px 12px", background: t.inputBg, border: `1px solid ${t.inputBorder}`, borderRadius: "10px", color: t.text, fontSize: "16px", fontFamily: "inherit" }} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", color: t.text, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>Cancel</button>
          <button onClick={() => onSave(draft)} style={{ flex: 1, padding: "12px", background: t.rummyAccent, border: "none", borderRadius: "12px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>Save</button>
        </div>
      </div>
    </div>
  );
}

// Round-by-round table, sorted by total, with rank movement since last round.
export function JudgementScoreboard({ t, names, scores: allScores, showBids = false }) {
  const totals = allScores.map(arr => arr.reduce((a, b) => a + b, 0));
  const sorted = names
    .map((name, pi) => ({ name, pi, total: totals[pi], scores: allScores[pi] || [] }))
    .sort((a, b) => b.total - a.total);
  // Compute rank movement: compare rank this round vs previous round
  const prevTotals = sorted.map(({ scores }) => scores.slice(0, -1).reduce((a, b) => a + b, 0));
  const prevRanked = [...sorted].sort((a, b) => {
    const ai = sorted.indexOf(a), bi = sorted.indexOf(b);
    return prevTotals[bi] - prevTotals[ai];
  }).map(p => p.pi);
  const currRanked = sorted.map(p => p.pi);
  return (
    <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", marginBottom: "20px", overflow: "hidden" }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", fontSize: "13px", tableLayout: "auto" }}>
          <thead>
            <tr style={{ background: t.rummyBg }}>
              <th style={{ padding: "10px 12px", textAlign: "left", color: t.rummyMuted, fontWeight: 600, whiteSpace: "nowrap", position: "sticky", left: 0, background: t.rummyBg, zIndex: 2, minWidth: "90px" }}>Player</th>
              {allScores[0].map((_, ri) => (
                <th key={ri} style={{ padding: "10px 8px", textAlign: "center", color: t.rummyMuted, fontWeight: 600, whiteSpace: "nowrap" }}>R{ri + 1}</th>
              ))}
              <th style={{ padding: "10px 8px", textAlign: "center", color: t.rummyAccent, fontWeight: 700, whiteSpace: "nowrap" }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ name, pi, total, scores }, rank) => {
              const prevRank = prevRanked.indexOf(pi);
              const moved = scores.length > 1 ? prevRank - rank : null;
              return (
                <tr key={pi} style={{ borderTop: `1px solid ${t.rummyTableBorder}` }}>
                  <td style={{ padding: "9px 12px", color: t.text, fontWeight: 600, whiteSpace: "nowrap", position: "sticky", left: 0, background: t.rummyCard, zIndex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span>{name}</span>
                      {moved !== null && moved !== 0 && (
                        <span style={{ fontSize: "11px", fontWeight: 700, color: moved > 0 ? t.successBorder : t.rummyDanger }}>
                          {moved > 0 ? `▲${moved}` : `▼${Math.abs(moved)}`}
                        </span>
                      )}
                      {moved === 0 && scores.length > 1 && (
                        <span style={{ fontSize: "11px", color: t.rummyMuted }}>–</span>
                      )}
                    </div>
                  </td>
                  {scores.map((sc, ri) => (
                    <td key={ri} style={{ padding: "9px 8px", textAlign: "center", color: sc >= 0 ? t.rummyAccent : t.rummyDanger, fontWeight: 600 }}>{showBids ? `${judgementBidFromScore(sc)}${sc > 0 ? "✓" : "✗"}` : (sc > 0 ? `+${sc}` : sc)}</td>
                  ))}
                  <td style={{ padding: "9px 8px", textAlign: "center", fontWeight: 800, color: total >= 0 ? t.rummyAccent : t.rummyDanger, whiteSpace: "nowrap" }}>{total > 0 ? `+${total}` : total}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
