import { useState, useEffect } from "react";
import { LIVE_RELAY, buildJudgementRounds, JUDGEMENT_TRUMP_CYCLE, withTiedRanks } from "./logic";
import { JudgementRankBadge, JudgementBidCount, JudgementScoreboard } from "./parts";
import { JudgementPositionChart } from "./PositionChart";

// ─── JUDGEMENT LIVE VIEWER ────────────────────────────────────────────────────

export function JudgementLive({ t, id }) {
  const [data, setData] = useState(null);
  const [conn, setConn] = useState("connecting"); // connecting | live | lost

  useEffect(() => {
    document.title = "Judgement · Live Scores";
    let es = null;
    let latestTs = 0;
    const connect = () => {
      if (es) es.close();
      es = new EventSource(`${LIVE_RELAY}/${id}/sse?since=all`);
      es.onopen = () => setConn("live");
      es.onerror = () => setConn("lost");
      es.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.event !== "message") return;
          const d = JSON.parse(msg.message);
          if (d?.v !== 1 || !(d.ts > latestTs)) return;
          latestTs = d.ts;
          setData(d);
        } catch { /* ignore anything that isn't a scoreboard snapshot */ }
      };
    };
    connect();
    // iOS Safari drops the connection while the phone sleeps; reopen it on return.
    const onVisible = () => { if (document.visibilityState === "visible") connect(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { es?.close(); document.removeEventListener("visibilitychange", onVisible); };
  }, [id]);

  const rounds = data ? buildJudgementRounds(data.cfg || {}) : [];
  const names = data?.names || [];
  const scores = data?.scores || [];
  const bids = data?.bids || [];
  const playing = data?.phase === "playing";
  const finished = data?.phase === "finished";
  const started = playing || finished;
  const roundCards = rounds[data?.round]?.cards ?? 0;
  const trump = JUDGEMENT_TRUMP_CYCLE[(data?.round || 0) % 5];
  const ranked = withTiedRanks(names
    .map((name, i) => ({ name, i, total: (scores[i] || []).reduce((a, b) => a + b, 0), bid: bids[i] }))
    .sort((a, b) => b.total - a.total));
  const showTable = started && !data.totalsOnly && scores[0]?.length > 0;
  const showChart = started && !data.totalsOnly && scores[0]?.length >= 2 && names.length >= 2;
  const bidsLocked = playing && data.sub === "results" && bids.length > 0;
  const bidTotal = bids.reduce((a, b) => a + b, 0);
  const live = {
    connecting: { dot: "rgba(255,255,255,0.5)", label: "CONNECTING…" },
    live: { dot: "#4cd964", label: "LIVE" },
    lost: { dot: "#f5a623", label: "RECONNECTING…" },
  }[conn];

  let subtitle = "Waiting for the scorekeeper…";
  if (data?.phase === "setup") subtitle = "Setting up the next game…";
  const playedCount = scores[0]?.length || 0;
  if (finished) subtitle = playedCount < rounds.length ? `Final scores · ended after ${playedCount} of ${rounds.length} rounds` : `Final scores · ${rounds.length} rounds`;
  if (playing) subtitle = `Round ${data.round + 1} of ${rounds.length} · ${roundCards} card${roundCards !== 1 ? "s" : ""} dealt`;
  const status = playing ? (data.sub === "results" && bids.length ? "Bids are in · round in play" : "Bidding…") : null;

  return (
    <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "'Lora', Georgia, serif", paddingBottom: "40px" }}>
      <div style={{ background: t.rummyHeader, position: "sticky", top: 0, zIndex: 30 }}>
        <div style={{ padding: "16px 24px 14px", textAlign: "center" }}>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 900, color: t.rummyHeaderText }}>🎴 Judgement</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginTop: "6px", background: "rgba(255,255,255,0.12)", borderRadius: "20px", padding: "3px 10px", fontSize: "11px", fontWeight: 700, color: "#fff", letterSpacing: "0.06em" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: live.dot }} />
            {live.label}
          </div>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "12px", marginTop: "8px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
            <span>{subtitle}</span>
            {playing && (
              <span style={{ background: "rgba(255,255,255,0.15)", borderRadius: "20px", padding: "2px 10px", fontWeight: 700, fontSize: "13px", color: trump.color, letterSpacing: "0.02em" }}>
                {trump.symbol} {trump.suit}
              </span>
            )}
          </div>
        </div>
      </div>

      <div style={{ padding: "20px 16px", maxWidth: "540px", margin: "0 auto" }}>
        {!started && (
          <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", padding: "28px 20px", textAlign: "center", color: t.rummyMuted, fontSize: "14px", lineHeight: 1.5 }}>
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>📡</div>
            Scores will appear here as soon as the game starts.<br />Keep this page open; it updates by itself.
          </div>
        )}

        {started && (
          <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "16px", justifyContent: "center" }}>
            {rounds.map((r, i) => {
              const done = finished ? i < playedCount : i < data.round;
              const active = playing && i === data.round;
              return (
                <div key={i} style={{
                  width: "28px", height: "28px", borderRadius: "50%",
                  background: done ? t.rummyAccent : active ? t.rummyAccentLight : t.rummyCard,
                  border: `2px solid ${active || done ? t.rummyAccent : t.rummyTableBorder}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "10px", fontWeight: 700,
                  color: done ? "#fff" : active ? t.accentDark : t.rummyMuted,
                }}>{r.cards}</div>
              );
            })}
          </div>
        )}

        {status && (
          <div style={{ textAlign: "center", fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: bidsLocked ? "4px" : "12px" }}>{status}</div>
        )}

        {bidsLocked && (
          <div style={{ textAlign: "center", fontSize: "14px", color: t.rummyMuted, marginBottom: "14px" }}>
            <JudgementBidCount total={bidTotal} tricks={roundCards} t={t} />
          </div>
        )}

        {started && ranked.map(p => (
          <div key={p.i} style={{ display: "flex", alignItems: "center", gap: "14px", background: p.rank === 1 ? t.rummyCard : t.rummyBg, border: `2px solid ${p.rank === 1 ? t.rummyAccent : t.rummyCardBorder}`, borderRadius: "14px", padding: "14px 16px", marginBottom: "10px", boxShadow: p.rank === 1 ? t.cardShadow : "none" }}>
            <div style={{ width: "34px", textAlign: "center", flexShrink: 0 }}><JudgementRankBadge rank={p.rank} tied={p.tied} t={t} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "17px", fontWeight: 700, color: t.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
              {playing && p.bid !== undefined && (
                <div style={{ fontSize: "12px", marginTop: "2px", color: p.bid > 0 ? t.rummyDanger : t.rummyMuted, fontWeight: p.bid > 0 ? 800 : 400 }}>Bid {p.bid} this round</div>
              )}
            </div>
            <div style={{ fontSize: "20px", fontWeight: 800, color: p.total >= 0 ? t.rummyAccent : t.rummyDanger }}>{p.total > 0 ? `+${p.total}` : p.total}</div>
          </div>
        ))}

        {showChart && (
          <>
            <div style={{ fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", margin: "22px 0 10px" }}>Position over time</div>
            <JudgementPositionChart t={t} names={names} scores={scores} totalRounds={finished ? playedCount : rounds.length} />
          </>
        )}

        {showTable && (
          <>
            <div style={{ fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", margin: "22px 0 10px" }}>Round by round</div>
            <JudgementScoreboard t={t} names={names} scores={scores} />
          </>
        )}

        {started && (
          <div style={{ textAlign: "center", fontSize: "11px", color: t.rummyMuted, marginTop: "8px" }}>Updates automatically · no refresh needed</div>
        )}
      </div>
    </div>
  );
}
