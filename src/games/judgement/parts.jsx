import { useState } from "react";
import { liveLink, judgementBidFromScore } from "./logic";
import { display, num, signed, RADIUS, SUIT_RED, inputStyle } from "../../theme";
import { Group, Button, Sheet, SheetTitle, Dot, MiniCard } from "../../ui";

// "7 bid of 9 tricks": blue when exact, red when over, muted when under.
export function JudgementBidCount({ total, tricks, t }) {
  const color = total === tricks ? t.blue : total > tricks ? t.red : t.muted;
  return <span style={num}><span style={{ color, fontWeight: 650 }}>{total} bid</span> of {tricks} trick{tricks !== 1 ? "s" : ""}</span>;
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
    idle: { color: t.muted, text: "Connecting…" },
    sending: { color: t.muted, text: "Sending latest scores…" },
    ok: { color: t.green, text: "Live. Viewers are up to date." },
    error: { color: t.red, text: "Can't reach the live server. Retrying…" },
  }[status] || { color: t.muted, text: "" };
  return (
    <Sheet t={t} onClose={onClose} label="Live scores">
      <SheetTitle t={t} sub="Send this link to the table. Anyone who opens it sees the scoreboard update after every round.">Live scores</SheetTitle>
      <div style={{ background: t.sunk, border: `1px solid ${t.line}`, borderRadius: RADIUS.input, padding: "10px 12px", fontSize: 14, color: t.ink, wordBreak: "break-all", userSelect: "all", WebkitUserSelect: "all" }}>{link}</div>
      <div role="status" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 600, color: statusLine.color, margin: "10px 0 18px" }}>
        <Dot color={statusLine.color} />{statusLine.text}
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
        {canShare && <Button t={t} variant="primary" icon="share" onClick={shareLink} style={{ flex: 1 }}>Share</Button>}
        <Button t={t} variant={canShare ? "secondary" : "primary"} icon={copied ? "check" : "copy"} onClick={copyLink} style={{ flex: 1 }}>{copied ? "Copied" : "Copy link"}</Button>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Button t={t} variant="quiet" onClick={onStop} style={{ flex: 1, color: t.red }}>Stop sharing</Button>
        <Button t={t} onClick={onClose} style={{ flex: 1 }}>Done</Button>
      </div>
    </Sheet>
  );
}

// Rename players mid-game. Only names change: scores, bids and the round in
// progress are untouched. Tapping outside doesn't close it, so edits aren't lost.
export function JudgementNamesModal({ t, names, onSave, onClose }) {
  const [draft, setDraft] = useState(names);
  return (
    <Sheet t={t} onClose={() => {}} label="Edit names">
      <SheetTitle t={t} sub="Scores and this round's bids stay as they are.">Edit names</SheetTitle>
      <div style={{ overflowY: "auto", flex: 1, minHeight: 0, margin: "0 -20px", padding: "0 20px" }}>
        <Group t={t}>
          {draft.map((name, i) => (
            <div key={i} className="row" style={{ display: "flex", alignItems: "center", gap: 12, padding: "6px 12px 6px 16px" }}>
              <span style={{ ...display(20, 750), color: t.muted, width: 20, textAlign: "right", flexShrink: 0 }}>{i + 1}</span>
              <input type="search" value={name === `Player ${i + 1}` ? "" : name} placeholder={`Player ${i + 1}`} autoComplete="off" autoCorrect="off" spellCheck={false} aria-label={`Player ${i + 1} name`}
                onChange={e => { const v = e.target.value; setDraft(d => d.map((x, j) => (j === i ? v : x))); }}
                style={{ ...inputStyle(t), background: "transparent", border: "1px solid transparent", padding: "0 4px" }} />
            </div>
          ))}
        </Group>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <Button t={t} onClick={onClose} style={{ flex: 1 }}>Cancel</Button>
        <Button t={t} variant="primary" onClick={() => onSave(draft)} style={{ flex: 1 }}>Save names</Button>
      </div>
    </Sheet>
  );
}

// Round-by-round table, sorted by total, with rank movement since last round.
export function JudgementScoreboard({ t, names, scores: allScores, showBids = false }) {
  const totals = allScores.map(arr => arr.reduce((a, b) => a + b, 0));
  const sorted = names
    .map((name, pi) => ({ name, pi, total: totals[pi], scores: allScores[pi] || [] }))
    .sort((a, b) => b.total - a.total);
  // Rank movement: this round's position vs. the previous round's
  const prevTotals = sorted.map(({ scores }) => scores.slice(0, -1).reduce((a, b) => a + b, 0));
  const prevRanked = [...sorted].sort((a, b) => {
    const ai = sorted.indexOf(a), bi = sorted.indexOf(b);
    return prevTotals[bi] - prevTotals[ai];
  }).map(p => p.pi);
  const cell = { padding: "10px 7px", textAlign: "right", whiteSpace: "nowrap", ...num };
  return (
    <Group t={t}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", fontSize: 15, minWidth: "100%" }}>
          <thead>
            <tr style={{ background: t.sunk, color: t.muted, fontSize: 13 }}>
              <th scope="col" style={{ ...cell, textAlign: "left", fontWeight: 600, paddingLeft: 16, position: "sticky", left: 0, zIndex: 2, background: t.sunk, minWidth: 110 }}>Player</th>
              {allScores[0].map((_, ri) => <th key={ri} scope="col" style={{ ...cell, fontWeight: 600 }}>R{ri + 1}</th>)}
              <th scope="col" style={{ ...cell, fontWeight: 650, color: t.ink, paddingRight: 16, paddingLeft: 12, position: "sticky", right: 0, boxShadow: `inset 1px 0 0 ${t.line}`, zIndex: 2, background: t.sunk }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ name, pi, total, scores }, rank) => {
              const prevRank = prevRanked.indexOf(pi);
              const moved = scores.length > 1 ? prevRank - rank : null;
              return (
                <tr key={pi} style={{ borderTop: `1px solid ${t.line}` }}>
                  <th scope="row" style={{ ...cell, textAlign: "left", fontWeight: 600, color: t.ink, paddingLeft: 16, position: "sticky", left: 0, zIndex: 1, background: t.card }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis" }}>{name}</span>
                      {moved !== null && moved !== 0 && (
                        <span aria-label={moved > 0 ? `up ${moved}` : `down ${-moved}`} style={{ fontSize: 12, fontWeight: 700, color: moved > 0 ? t.green : t.red }}>
                          {moved > 0 ? `▲${moved}` : `▼${-moved}`}
                        </span>
                      )}
                    </span>
                  </th>
                  {scores.map((sc, ri) => (
                    <td key={ri} style={{ ...cell, color: sc >= 0 ? t.body : t.red, fontWeight: 500 }}>
                      {showBids ? `${judgementBidFromScore(sc)}${sc > 0 ? "✓" : "✗"}` : signed(sc)}
                    </td>
                  ))}
                  <td style={{ ...cell, ...display(20), color: total < 0 ? t.red : t.ink, paddingRight: 16, paddingLeft: 12, position: "sticky", right: 0, boxShadow: `inset 1px 0 0 ${t.line}`, zIndex: 1, background: t.card }}>{signed(total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Group>
  );
}

// Cards dealt per round as a row of little cards: played rounds filled,
// the current round outlined in blue, rounds to come faint.
export function RoundStrip({ t, rounds, current = -1, playedCount = 0, label }) {
  return (
    <div role="list" aria-label={label || "Cards dealt each round"} style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
      {rounds.map((r, i) => {
        const state = i < playedCount ? "done" : i === current ? "active" : "faint";
        return (
          <div key={i} role="listitem" aria-label={`Round ${i + 1}: ${r.cards} card${r.cards !== 1 ? "s" : ""}${state === "active" ? ", now" : state === "done" ? ", played" : ""}`}>
            <MiniCard t={t} index={r.cards} w={25} state={state} />
          </div>
        );
      })}
    </div>
  );
}

// The trump for this round, shown as a card with its suit.
export function TrumpBlock({ t, trump, cards, round, total, children }) {
  const isNone = trump.pip === "none";
  return (
    <Group t={t} style={{ padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
        <MiniCard t={t} suit={trump.pip} w={46} />
        <div style={{ minWidth: 0 }}>
          <div style={{ ...display(28), color: isNone ? t.ink : SUIT_RED[trump.pip] ? t.red : t.ink }}>{isNone ? "No trump" : `${trump.suit} are trump`}</div>
          <div style={{ fontSize: 15, color: t.muted, marginTop: 4, ...num }}>Round {round} of {total}, {cards} card{cards !== 1 ? "s" : ""} each</div>
        </div>
      </div>
      {children}
    </Group>
  );
}
