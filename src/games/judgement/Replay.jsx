import { useState, useEffect } from "react";
import { encodeReplay, decodeReplay, savePastGame, loadPastGames, withTiedRanks } from "./logic";
import { JudgementScoreboard } from "./parts";
import { JudgementPositionChart } from "./PositionChart";
import { signed } from "../../theme";
import { Screen, Content, TopBar, Button, Group, Row, SectionTitle, Segmented, ConfirmSheet, MiniCard, Icon } from "../../ui";
import { Standings, WinnerLine } from "../shared";

// Builds the replay link ahead of time so the tap can open the iOS share sheet
// immediately (Safari only allows share() right after a tap).
export function ReplayShareButton({ t, game, style }) {
  const [link, setLink] = useState(null);
  const [copied, setCopied] = useState(false);
  const gameJson = JSON.stringify({ id: game.id ?? null, t: game.t ?? null, cfg: game.cfg, names: game.names, scores: game.scores });
  useEffect(() => {
    let alive = true;
    encodeReplay(JSON.parse(gameJson))
      .then(code => { if (alive) setLink(`${window.location.origin}/#replay=${code}`); })
      .catch(() => { if (alive) setLink(null); });
    return () => { alive = false; };
  }, [gameJson]);
  const share = async () => {
    if (!link) return;
    if (typeof navigator.share === "function") {
      try { await navigator.share({ title: "Judgement replay", url: link }); return; }
      catch (e) { if (e?.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", link);
    }
  };
  return (
    <Button t={t} size="sm" icon={copied ? "check" : "share"} onClick={share} disabled={!link} style={style}>
      {copied ? "Link copied" : "Share replay"}
    </Button>
  );
}

export function JudgementReplay({ t, game, onBack, onDelete, onSave }) {
  const [showBids, setShowBids] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saved, setSaved] = useState(false);
  const n = game.names.length;
  const rounds = game.scores[0]?.length || 0;
  const ranked = withTiedRanks(game.names
    .map((name, i) => ({ name, i, key: i, total: game.scores[i].reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total));
  const date = game.t ? new Date(game.t).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" }) : null;

  return (
    <Screen t={t}>
      <TopBar t={t} onBack={onBack} title="Judgement replay" sticky={false}
        subtitle={[date, `${rounds} rounds`, `${n} players`].filter(Boolean).join(", ")}>
        <div style={{ display: "flex", gap: 8 }}>
          <ReplayShareButton t={t} game={game} style={{ flex: 1 }} />
          {onSave && (
            <Button t={t} size="sm" icon={saved ? "check" : "star"} onClick={() => { onSave(); setSaved(true); }} disabled={saved} style={{ flex: 1 }}>
              {saved ? "Saved" : "Save to my games"}
            </Button>
          )}
          {onDelete && <Button t={t} size="sm" variant="danger" icon="trash" onClick={() => setConfirmDelete(true)} style={{ flex: 1 }}>Delete</Button>}
        </div>
      </TopBar>

      <Content>
        <WinnerLine t={t} ranking={ranked} />
        <Standings t={t} ranking={ranked} signedTotals />

        {rounds >= 2 && n >= 2 && (
          <>
            <SectionTitle t={t}>Position over time</SectionTitle>
            <JudgementPositionChart t={t} names={game.names} scores={game.scores} totalRounds={rounds} />
          </>
        )}

        {rounds > 0 && (
          <>
            <SectionTitle t={t} right={
              <Segmented t={t} label="Show scores or bids" value={showBids} onChange={setShowBids} style={{ width: 150 }}
                options={[{ value: false, label: "Scores" }, { value: true, label: "Bids" }]} />
            }>Round by round</SectionTitle>
            <JudgementScoreboard t={t} names={game.names} scores={game.scores} showBids={showBids} />
          </>
        )}
      </Content>

      {confirmDelete && (
        <ConfirmSheet t={t} title="Delete this game?" confirmLabel="Delete" onConfirm={onDelete} onCancel={() => setConfirmDelete(false)}
          body="It's removed from Past games on this phone. Replay links you've already shared keep working." />
      )}
    </Screen>
  );
}

// Opened from a replay link: unpack the game from the URL, then show it.
export function JudgementReplayLink({ t, code, onExit }) {
  const [game, setGame] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    document.title = "Judgement · Replay";
    let alive = true;
    decodeReplay(code)
      .then(g => { if (alive) setGame(g); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [code]);
  if (game) {
    return <JudgementReplay t={t} game={game} onBack={onExit}
      onSave={() => savePastGame({ ...game, id: game.id || `link-${game.t ?? ""}-${game.names.join("|")}` })} />;
  }
  return (
    <Screen t={t}>
      <TopBar t={t} title="Judgement replay" />
      <Content>
        <Group t={t} style={{ padding: "20px 18px" }}>
          {failed ? (
            <>
              <div style={{ fontSize: 18, fontWeight: 650, color: t.ink, marginBottom: 6 }}>This replay link is incomplete</div>
              <div style={{ fontSize: 15, color: t.body, lineHeight: 1.5 }}>Ask for the link again; it may have been cut off when it was copied.</div>
              <Button t={t} variant="primary" onClick={onExit} style={{ marginTop: 16 }}>Open the app</Button>
            </>
          ) : (
            <div role="status" style={{ fontSize: 15, color: t.muted }}>Loading replay…</div>
          )}
        </Group>
      </Content>
    </Screen>
  );
}

// "Past games" list on the Judgement start screen.
export function JudgementPastGames({ t, onOpen }) {
  const [games] = useState(loadPastGames);
  if (games.length === 0) return null;
  return (
    <>
      <SectionTitle t={t} style={{ marginTop: 36 }}>Past games</SectionTitle>
      <Group t={t}>
        {games.map(g => {
          const totals = g.scores.map(arr => arr.reduce((a, b) => a + b, 0));
          const top = Math.max(...totals);
          const winners = g.names.filter((_, i) => totals[i] === top).join(" & ");
          const rounds = g.scores[0]?.length || 0;
          const d = g.t ? new Date(g.t) : null;
          return (
            <Row key={g.id} onClick={() => onOpen(g)} style={{ padding: "10px 12px 10px 14px", minHeight: 64 }}>
              <MiniCard t={t} index={d ? d.getDate() : "?"} sub={d ? d.toLocaleDateString([], { month: "short" }) : null} w={34} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 16, fontWeight: 650, color: t.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{winners} won, {signed(top)}</div>
                <div style={{ fontSize: 14, color: t.muted }}>{g.names.length} players, {rounds} rounds{d && d.getFullYear() !== new Date().getFullYear() ? `, ${d.getFullYear()}` : ""}</div>
              </div>
              <Icon name="chevron" size={18} style={{ color: t.muted }} />
            </Row>
          );
        })}
      </Group>
    </>
  );
}
