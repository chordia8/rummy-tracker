// Read-only peek at each game's saved state, for the "in progress" line on Home.
import { buildJudgementRounds } from "./judgement/logic";
import { loadUnoSaved } from "./uno/logic";

const read = key => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};

export function gameStatus(id) {
  if (id === "judgement") {
    const s = read("judgement-state");
    if (!s) return null;
    const total = buildJudgementRounds(s.roundConfig || { maxCards: 9, direction: "down", roundsAtOne: 2 }).length;
    if (s.phase === "playing") return `Round ${s.currentRound + 1} of ${total} in progress`;
    if (s.phase === "finished") return "Final scores ready";
    return null;
  }
  if (id === "uno") {
    const s = loadUnoSaved();
    if (!s) return null;
    const st = s.state;
    if (st?.phase === "ended") return null;
    if (!st?.names) return "Table open";
    return st.over != null ? `${st.names[st.over]} won` : `Table open, ${st.names[st.cur]}'s turn`;
  }
  if (id === "rummy") {
    const s = read("liverpool-rummy-state");
    if (s?.phase === "game") return `Round ${s.currentRound + 1} of 7 in progress`;
    if (s?.phase === "end") return "Final results ready";
    return null;
  }
  if (id === "cabo") {
    const s = read("cabo-state");
    if (s?.phase === "game") return `Round ${s.currentRound + 1} in progress`;
    if (s?.phase === "end") return "Final results ready";
    return null;
  }
  return null;
}
