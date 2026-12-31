import { useState, useEffect } from "react";
import { liveSocketUrl, verifyLive, buildJudgementRounds, JUDGEMENT_TRUMP_CYCLE, withTiedRanks } from "./logic";
import { JudgementBidCount, JudgementScoreboard, RoundStrip, TrumpBlock } from "./parts";
import { JudgementPositionChart } from "./PositionChart";
import { num } from "../../theme";
import { Screen, Content, TopBar, Group, SectionTitle, Dot } from "../../ui";
import { Standings } from "../shared";

// ─── JUDGEMENT LIVE VIEWER ────────────────────────────────────────────────────

export function JudgementLive({ t, id, pub }) {
  const [data, setData] = useState(null);
  const [conn, setConn] = useState("connecting"); // connecting | live | lost

  useEffect(() => {
    if (!pub) return; // links from before signing: nothing to trust
    document.title = "Judgement · Live Scores";
    let ws = null;
    let ping = null;
    let retry = null;
    let closed = false;
    let latestTs = 0;
    const connect = () => {
      clearInterval(ping);
      clearTimeout(retry);
      if (ws) { ws.onclose = null; ws.close(); }
      ws = new WebSocket(liveSocketUrl(id, pub));
      ws.onopen = () => {
        setConn("live");
        ping = setInterval(() => { try { ws.send("ping"); } catch { /* reconnects on close */ } }, 10000);
      };
      ws.onclose = () => {
        clearInterval(ping);
        if (closed) return;
        setConn("lost");
        retry = setTimeout(connect, 2000);
      };
      ws.onmessage = async (e) => {
        try {
          if (e.data === "pong") return;
          // Only snapshots signed by the scorer's key count; anything else is dropped.
          const d = await verifyLive(pub, JSON.parse(e.data));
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
    return () => {
      closed = true;
      clearInterval(ping);
      clearTimeout(retry);
      if (ws) { ws.onclose = null; ws.close(); }
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [id, pub]);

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
    .map((name, i) => ({ name, i, key: i, total: (scores[i] || []).reduce((a, b) => a + b, 0), bid: bids[i] }))
    .sort((a, b) => b.total - a.total));
  const showTable = started && !data.totalsOnly && scores[0]?.length > 0;
  const showChart = started && !data.totalsOnly && scores[0]?.length >= 2 && names.length >= 2;
  const bidsLocked = playing && data.sub === "results" && bids.length > 0;
  const bidTotal = bids.reduce((a, b) => a + b, 0);
  const live = {
    connecting: { dot: t.muted, label: "Connecting" },
    live: { dot: t.green, label: "Live" },
    lost: { dot: t.red, label: "Reconnecting" },
  }[conn];

  let subtitle = pub ? "Waiting for the scorekeeper…" : "This link is out of date";
  if (data?.phase === "setup") subtitle = "Setting up the next game…";
  const playedCount = scores[0]?.length || 0;
  if (finished) subtitle = playedCount < rounds.length ? `Final scores, ended after ${playedCount} of ${rounds.length} rounds` : `Final scores, ${rounds.length} rounds`;
  if (playing) subtitle = `Round ${data.round + 1} of ${rounds.length}, live scores`;
  const status = playing ? (data.sub === "results" && bids.length ? "Bids are in, round in play" : "Bidding…") : null;

  return (
    <Screen t={t}>
      <TopBar t={t} title="Judgement" subtitle={subtitle}
        right={
          <span role="status" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 650, color: conn === "live" ? t.green : t.muted, padding: "0 4px", whiteSpace: "nowrap" }}>
            <Dot color={live.dot} />{live.label}
          </span>
        } />

      <Content>
        {!started && (
          <Group t={t} style={{ padding: "20px 18px" }}>
            <div style={{ fontSize: 18, fontWeight: 650, color: t.ink, marginBottom: 6 }}>Scores appear here when the game starts</div>
            <div style={{ fontSize: 15, color: t.body, lineHeight: 1.5 }}>Keep this page open; it updates by itself.</div>
          </Group>
        )}

        {playing && (
          <TrumpBlock t={t} trump={trump} cards={roundCards} round={data.round + 1} total={rounds.length}>
            <RoundStrip t={t} rounds={rounds} current={data.round} playedCount={data.round} />
          </TrumpBlock>
        )}
        {finished && (
          <Group t={t} style={{ padding: 14 }}>
            <RoundStrip t={t} rounds={rounds} playedCount={playedCount} />
          </Group>
        )}

        {started && (
          <SectionTitle t={t} right={bidsLocked ? <JudgementBidCount total={bidTotal} tricks={roundCards} t={t} /> : null}>
            {status || "Standings"}
          </SectionTitle>
        )}

        {started && (
          <Standings t={t} ranking={ranked} signedTotals
            detail={p => (playing && p.bid !== undefined ? (
              <div style={{ fontSize: 14, color: p.bid > 0 ? t.ink : t.muted, fontWeight: p.bid > 0 ? 600 : 400, ...num }}>Bid {p.bid} this round</div>
            ) : null)} />
        )}

        {showChart && (
          <>
            <SectionTitle t={t}>Position over time</SectionTitle>
            <JudgementPositionChart t={t} names={names} scores={scores} totalRounds={finished ? playedCount : rounds.length} />
          </>
        )}

        {showTable && (
          <>
            <SectionTitle t={t}>Round by round</SectionTitle>
            <JudgementScoreboard t={t} names={names} scores={scores} />
          </>
        )}

        {started && (
          <p style={{ textAlign: "center", fontSize: 13, color: t.muted, margin: "20px 0 0" }}>Updates by itself. No need to refresh.</p>
        )}
      </Content>
    </Screen>
  );
}
