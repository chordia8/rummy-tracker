import { useState, useEffect } from "react";
import { encodeReplay, decodeReplay, savePastGame, loadPastGames, withTiedRanks } from "./logic";
import { JudgementRankBadge, JudgementScoreboard } from "./parts";
import { JudgementPositionChart } from "./PositionChart";

// Builds the replay link ahead of time so the tap can open the iOS share sheet
// immediately (Safari only allows share() right after a tap).
export function ReplayShareButton({ game, style }) {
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
    <button onClick={share} disabled={!link} style={{ background: "#2e7d5b", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: link ? "pointer" : "default", fontFamily: "inherit", opacity: link ? 1 : 0.6, ...style }}>
      {copied ? "Link copied ✓" : "🔗 Share replay"}
    </button>
  );
}

export function JudgementReplay({ t, game, onBack, onDelete, onSave }) {
  const [showBids, setShowBids] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saved, setSaved] = useState(false);
  const n = game.names.length;
  const rounds = game.scores[0]?.length || 0;
  const ranked = withTiedRanks(game.names
    .map((name, i) => ({ name, i, total: game.scores[i].reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total));
  const date = game.t ? new Date(game.t).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" }) : null;
  const label = { fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em" };
  const pill = active => ({ background: active ? t.rummyAccent : "transparent", border: "none", borderRadius: "14px", color: active ? "#fff" : t.rummyMuted, fontSize: "12px", fontWeight: 700, padding: "4px 12px", cursor: "pointer", fontFamily: "inherit" });

  return (
    <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "'Lora', Georgia, serif", paddingBottom: "40px" }}>
      <div style={{ background: t.rummyHeader, position: "sticky", top: 0, zIndex: 30 }}>
        <div style={{ padding: "20px 24px 12px", textAlign: "center", position: "relative" }}>
          {onBack && <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>}
          <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "22px", fontWeight: 900, color: t.rummyHeaderText, margin: "0 0 4px" }}>🎴 Judgement Replay</h1>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "12px" }}>{[date, `${rounds} rounds`, `${n} players`].filter(Boolean).join(" · ")}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: "10px", paddingBottom: "14px", flexWrap: "wrap" }}>
          <ReplayShareButton game={game} />
          {onSave && (
            <button onClick={() => { onSave(); setSaved(true); }} disabled={saved} style={{ background: t.rummyAccent, border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: saved ? "default" : "pointer", fontFamily: "inherit" }}>{saved ? "Saved ✓" : "⭐ Save to my games"}</button>
          )}
          {onDelete && (
            <button onClick={() => setConfirmDelete(true)} style={{ background: "#c0392b", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>🗑 Delete</button>
          )}
        </div>
      </div>

      <div style={{ padding: "20px 16px", maxWidth: "540px", margin: "0 auto" }}>
        <div style={{ ...label, marginBottom: "10px" }}>Final standings</div>
        {ranked.map(p => (
          <div key={p.i} style={{ display: "flex", alignItems: "center", gap: "14px", background: p.rank === 1 ? t.rummyCard : t.rummyBg, border: `2px solid ${p.rank === 1 ? t.rummyAccent : t.rummyCardBorder}`, borderRadius: "14px", padding: "14px 16px", marginBottom: "10px", boxShadow: p.rank === 1 ? t.cardShadow : "none" }}>
            <div style={{ width: "34px", textAlign: "center", flexShrink: 0 }}><JudgementRankBadge rank={p.rank} tied={p.tied} t={t} /></div>
            <div style={{ flex: 1, minWidth: 0, fontFamily: "'Playfair Display', Georgia, serif", fontSize: "17px", fontWeight: 700, color: t.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
            <div style={{ fontSize: "20px", fontWeight: 800, color: p.total >= 0 ? t.rummyAccent : t.rummyDanger }}>{p.total > 0 ? `+${p.total}` : p.total}</div>
          </div>
        ))}

        {rounds >= 2 && n >= 2 && (
          <>
            <div style={{ ...label, margin: "24px 0 10px" }}>Position over time</div>
            <JudgementPositionChart t={t} names={game.names} scores={game.scores} totalRounds={rounds} />
          </>
        )}

        {rounds > 0 && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "24px 0 10px" }}>
              <div style={label}>Round by round</div>
              <div style={{ display: "flex", background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "16px", padding: "2px" }}>
                <button onClick={() => setShowBids(false)} style={pill(!showBids)}>Scores</button>
                <button onClick={() => setShowBids(true)} style={pill(showBids)}>Bids</button>
              </div>
            </div>
            <JudgementScoreboard t={t} names={game.names} scores={game.scores} showBids={showBids} />
          </>
        )}
      </div>

      {confirmDelete && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
          <div style={{ background: t.rummyCard, borderRadius: "20px", padding: "28px 24px", maxWidth: "360px", width: "100%", textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>🗑</div>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "8px" }}>Delete this game?</div>
            <div style={{ color: t.rummyMuted, fontSize: "14px", marginBottom: "24px" }}>It's removed from Past games on this phone. Replay links you've already shared keep working.</div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => setConfirmDelete(false)} style={{ flex: 1, padding: "12px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", color: t.text, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>Cancel</button>
              <button onClick={onDelete} style={{ flex: 1, padding: "12px", background: "#c0392b", border: "none", borderRadius: "12px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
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
    <div style={{ minHeight: "100vh", background: t.rummyBg, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", fontFamily: "'Lora', Georgia, serif" }}>
      <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", padding: "28px 20px", textAlign: "center", color: t.rummyMuted, fontSize: "14px", maxWidth: "360px" }}>
        {failed ? (
          <>
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>🤔</div>
            This replay link looks incomplete. Ask for the link again; it may have been cut off when it was copied.
            <div><button onClick={onExit} style={{ marginTop: "16px", background: t.rummyAccent, border: "none", borderRadius: "12px", color: "#fff", fontSize: "14px", fontWeight: 700, padding: "10px 18px", cursor: "pointer", fontFamily: "inherit" }}>Open the app</button></div>
          </>
        ) : "Loading replay…"}
      </div>
    </div>
  );
}

// "Past games" list on the Judgement start screen.
export function JudgementPastGames({ t, onOpen }) {
  const [games] = useState(loadPastGames);
  if (games.length === 0) return null;
  return (
    <div style={{ marginTop: "32px" }}>
      <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "12px" }}>Past Games</div>
      {games.map(g => {
        const totals = g.scores.map(arr => arr.reduce((a, b) => a + b, 0));
        const top = Math.max(...totals);
        const winners = g.names.filter((_, i) => totals[i] === top).join(" & ");
        const rounds = g.scores[0]?.length || 0;
        const date = g.t ? new Date(g.t).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) : "Saved game";
        return (
          <div key={g.id} onClick={() => onOpen(g)} style={{ display: "flex", alignItems: "center", gap: "12px", background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", padding: "12px 14px", marginBottom: "8px", cursor: "pointer", textAlign: "left" }}>
            <div style={{ fontSize: "22px" }}>🏆</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, color: t.text, fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{winners} · {top > 0 ? `+${top}` : top}</div>
              <div style={{ fontSize: "12px", color: t.rummyMuted }}>{date} · {g.names.length} players · {rounds} rounds</div>
            </div>
            <div style={{ fontSize: "20px", color: t.rummyMuted }}>›</div>
          </div>
        );
      })}
    </div>
  );
}
