import { useState, useEffect } from "react";
import { encodeReplay, decodeReplay, savePastGame, loadPastGames, withTiedRanks, replayCodesIn, pastGameFromReplay, isHomeScreenApp } from "./logic";
import { JudgementScoreboard } from "./parts";
import { JudgementPositionChart } from "./PositionChart";
import { signed, inputStyle, RADIUS } from "../../theme";
import { Screen, Content, TopBar, Button, Group, Row, SectionTitle, Segmented, ConfirmSheet, MiniCard, Icon, Sheet, SheetTitle } from "../../ui";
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
        {onSave && !isHomeScreenApp() && (
          <div style={{ display: "flex", gap: 10, padding: "10px 12px", marginBottom: 12, background: t.card, border: `1px solid ${t.line}`, borderRadius: RADIUS.input, color: t.body, fontSize: 15, lineHeight: 1.45 }}>
            <Icon name="tip" size={18} style={{ color: t.muted, marginTop: 1 }} />
            <span>Opened in Safari, so Save adds it to Safari only. To add it to the Home Screen app, copy this link, open the app, go to Judgement and tap <b>Add from link</b> under Past games.</span>
          </div>
        )}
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
      onSave={() => savePastGame(pastGameFromReplay(game))} />;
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

// Paste one or more replay links (e.g. a whole note of them) to add those
// games to Past games on this phone.
function AddFromLinkSheet({ t, onClose, onAdded }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const codes = replayCodesIn(text);
  const add = async () => {
    setBusy(true);
    setError(null);
    let added = 0;
    let broken = 0;
    for (const code of codes) {
      try { savePastGame(pastGameFromReplay(await decodeReplay(code))); added++; } catch { broken++; }
    }
    setBusy(false);
    if (added) onAdded(added, broken);
    else setError(`${broken === 1 ? "That link is" : "Those links are"} incomplete. Copy ${broken === 1 ? "it" : "them"} again from where you saved ${broken === 1 ? "it" : "them"}.`);
  };
  return (
    <Sheet t={t} onClose={onClose} label="Add games from replay links">
      <SheetTitle t={t} sub="Paste a replay link, or several at once (a whole note works). Each game is added to Past games on this phone.">Add from link</SheetTitle>
      <textarea value={text} onChange={e => { setText(e.target.value); setError(null); }} aria-label="Replay links"
        placeholder="Paste links here" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} rows={4}
        style={{ ...inputStyle(t), height: "auto", minHeight: 110, padding: "10px 12px", lineHeight: 1.4, resize: "vertical", wordBreak: "break-all" }} />
      <div role="status" style={{ fontSize: 14, margin: "8px 2px 16px", minHeight: 20, color: error ? t.red : codes.length ? t.green : t.muted, fontWeight: codes.length || error ? 600 : 400 }}>
        {error || (codes.length ? `${codes.length} game${codes.length !== 1 ? "s" : ""} found` : text.trim() ? "No replay link found in that text." : "")}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Button t={t} onClick={onClose} style={{ flex: 1 }}>Cancel</Button>
        <Button t={t} variant="primary" onClick={add} disabled={!codes.length || busy} style={{ flex: 1 }}>
          {busy ? "Adding…" : codes.length > 1 ? `Add ${codes.length} games` : "Add game"}
        </Button>
      </div>
    </Sheet>
  );
}

// "Past games" list on the Judgement start screen, newest game first.
export function JudgementPastGames({ t, onOpen }) {
  const [games, setGames] = useState(loadPastGames);
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState(null);
  const sorted = [...games].sort((a, b) => (b.t ?? 0) - (a.t ?? 0));
  return (
    <>
      <SectionTitle t={t} style={{ marginTop: 36 }}
        right={<Button t={t} size="sm" variant="quiet" icon="plus" onClick={() => setAdding(true)} style={{ color: t.blue, marginRight: -8, height: 32 }}>Add from link</Button>}>
        Past games
      </SectionTitle>
      {note && <div role="status" style={{ fontSize: 14, fontWeight: 600, color: t.green, margin: "-2px 2px 10px" }}>{note}</div>}
      {sorted.length === 0 ? (
        <Group t={t} style={{ padding: "14px 16px", fontSize: 15, color: t.muted, lineHeight: 1.45 }}>
          Finished games are saved here. Have a replay link? Tap Add from link.
        </Group>
      ) : (
        <Group t={t}>
          {sorted.map(g => {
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
      )}
      {adding && (
        <AddFromLinkSheet t={t} onClose={() => setAdding(false)}
          onAdded={(added, broken) => {
            setGames(loadPastGames());
            setAdding(false);
            setNote(`Added ${added} game${added !== 1 ? "s" : ""}.${broken ? ` ${broken} link${broken !== 1 ? "s were" : " was"} incomplete.` : ""}`);
          }} />
      )}
    </>
  );
}
