// ─── SCORE-TRACKER BUILDING BLOCKS ───────────────────────────────────────────
// Shared by Liverpool Rummy and Cabo (and the Judgement header). The pattern:
// sticky header (back, title, round counter) → Rules / Restart row during a
// game → inline rules → bottom-sheet confirm → scoreboard sorted best first.

import { display, num, signed, inputStyle, scoreInputStyle } from "../theme";
import { TopBar, ActionRow, Button, Group, Row, SectionTitle, NumberPicker } from "../ui";

export function GameHeader({ t, onBack, title, subtitle, right, inGame, showRules, onRules, onRestart, restartLabel = "Restart", extra }) {
  return (
    <TopBar t={t} onBack={onBack} title={title} subtitle={subtitle} right={right}>
      {inGame && (
        <ActionRow>
          <Button t={t} size="sm" icon="rules" active={showRules} onClick={onRules} aria-expanded={showRules} style={{ flex: 1 }}>Rules</Button>
          {extra}
          <Button t={t} size="sm" variant="danger" icon="restart" onClick={onRestart} style={{ flex: 1 }}>{restartLabel}</Button>
        </ActionRow>
      )}
    </TopBar>
  );
}

export function PlayerSetup({ t, counts, playerCount, setPlayerCount, names, onNameChange, placeholder, onStart, startLabel = "Start game", countPicker }) {
  return (
    <>
      <SectionTitle t={t} style={{ marginTop: 8 }}>Players</SectionTitle>
      {countPicker || <NumberPicker t={t} label="Number of players" values={counts} value={playerCount} onChange={setPlayerCount} />}
      <SectionTitle t={t}>Names</SectionTitle>
      <Group t={t}>
        {Array.from({ length: playerCount }).map((_, i) => (
          <Row key={i} style={{ padding: "8px 12px 8px 16px", gap: 12 }}>
            <span style={{ ...display(20, 750), color: t.muted, width: 20, textAlign: "right" }}>{i + 1}</span>
            <input type="search" autoComplete="off" autoCorrect="off" spellCheck={false} aria-label={`Player ${i + 1} name`}
              value={names[i] && names[i] !== placeholder(i) ? names[i] : ""} onChange={e => onNameChange(i, e.target.value)} placeholder={placeholder(i)}
              style={{ ...inputStyle(t), background: "transparent", border: "1px solid transparent", padding: "0 4px" }} />
          </Row>
        ))}
      </Group>
      <Button t={t} variant="primary" onClick={onStart} style={{ width: "100%", marginTop: 20 }}>{startLabel}</Button>
    </>
  );
}

// One row per player: name, running total, points input (iOS number pad).
export function ScoreEntry({ t, names, totals, inputs, onInput, marks = [] }) {
  return (
    <Group t={t}>
      {names.map((name, i) => (
        <Row key={i} style={{ padding: "8px 12px 8px 16px" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: t.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}{marks[i]}</div>
            <div style={{ fontSize: 13, color: t.muted, ...num }}>Total {totals[i]}</div>
          </div>
          <input type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" aria-label={`${name} points`}
            value={inputs[i]} onChange={e => onInput(i, e.target.value.replace(/\D/g, ""))} placeholder="0"
            style={scoreInputStyle(t)} />
        </Row>
      ))}
    </Group>
  );
}

// Round-by-round table, best total first. `lowWins` for Rummy/Cabo.
export function ScoreTable({ t, names, scores, lowWins, rounds }) {
  const totals = names.map((_, i) => (scores[i] || []).reduce((a, b) => a + b, 0));
  const order = names.map((_, i) => i).sort((a, b) => (lowWins ? totals[a] - totals[b] : totals[b] - totals[a]));
  const cols = rounds ?? (scores[0]?.length || 0);
  const cell = { padding: "10px 8px", textAlign: "right", whiteSpace: "nowrap", ...num };
  return (
    <Group t={t}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", fontSize: 15, width: "100%" }}>
          <thead>
            <tr style={{ background: t.sunk, color: t.muted, fontSize: 13 }}>
              <th scope="col" style={{ ...cell, textAlign: "left", fontWeight: 600, paddingLeft: 16, position: "sticky", left: 0, background: t.sunk }}>Player</th>
              {Array.from({ length: cols }, (_, r) => <th key={r} scope="col" style={{ ...cell, fontWeight: 600 }}>R{r + 1}</th>)}
              <th scope="col" style={{ ...cell, fontWeight: 650, color: t.ink, paddingRight: 16, paddingLeft: 12, position: "sticky", right: 0, boxShadow: `inset 1px 0 0 ${t.line}`, zIndex: 2, background: t.sunk }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {order.map(i => (
              <tr key={i} style={{ borderTop: `1px solid ${t.line}` }}>
                <th scope="row" style={{ ...cell, textAlign: "left", fontWeight: 600, color: t.ink, paddingLeft: 16, position: "sticky", left: 0, background: t.card, maxWidth: 130, overflow: "hidden", textOverflow: "ellipsis" }}>{names[i]}</th>
                {Array.from({ length: cols }, (_, r) => <td key={r} style={{ ...cell, color: t.body }}>{scores[i]?.[r] ?? ""}</td>)}
                <td style={{ ...cell, ...display(20), color: t.ink, paddingRight: 16, paddingLeft: 12, position: "sticky", right: 0, boxShadow: `inset 1px 0 0 ${t.line}`, zIndex: 1, background: t.card }}>{totals[i]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Group>
  );
}

// Final standings. `ranking` is sorted best first: [{ name, total, rank?, tied? }].
// Totals show signed (+20 / −10) when `signedTotals`.
export function Standings({ t, ranking, signedTotals, detail }) {
  return (
    <Group t={t}>
      {ranking.map((p, k) => {
        const rank = p.rank ?? k + 1;
        const first = rank === 1;
        return (
          <Row key={p.key ?? p.name + k} style={{ padding: "10px 16px", minHeight: 60 }}>
            <span style={{ ...display(first ? 30 : 24), width: 34, flexShrink: 0, color: first ? t.blue : t.muted }}>{p.tied ? `T${rank}` : rank}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 17, fontWeight: first ? 700 : 600, color: t.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
              {detail?.(p)}
            </div>
            <span style={{ ...display(first ? 30 : 26), color: signedTotals && p.total < 0 ? t.red : t.ink }}>{signedTotals ? signed(p.total) : p.total}</span>
          </Row>
        );
      })}
    </Group>
  );
}

// "Aadesh wins" / "Aadesh and Rohan tie" above final standings.
export function WinnerLine({ t, ranking }) {
  const top = ranking.filter(p => (p.rank ?? 1) === 1 && p.total === ranking[0]?.total).map(p => p.name);
  if (!top.length) return null;
  const text = top.length === 1 ? `${top[0]} wins` : `${top.slice(0, -1).join(", ")} and ${top[top.length - 1]} tie`;
  return <h2 style={{ ...display(40), color: t.ink, margin: "8px 2px 16px" }}>{text}</h2>;
}
