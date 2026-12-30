import { display } from "./theme";
import { Screen, Content, Group, Row, SectionTitle, MiniCard, Icon, ThemeToggle } from "./ui";
import { RECIPES } from "./recipes/data";
import { gameStatus } from "./games/status";

// ─── HOME ─────────────────────────────────────────────────────────────────────
// The one index: every game and recipe is a tap away. Each row leads with a
// mini playing card (game initial + suit, or a recipe's minutes).

const GAMES = [
  { id: "judgement", name: "Judgement", index: "J", suit: "spade", about: "Bid your tricks exactly, 2–15 players" },
  { id: "rummy", name: "Liverpool Rummy", index: "L", suit: "heart", about: "Seven contracts, 2–8 players" },
  { id: "cabo", name: "Cabo", index: "C", suit: "club", about: "Lowest hand wins, 2–8 players" },
  { id: "uno", name: "Uno No Mercy", index: "U", suit: "heart", about: "Synced turn clock, one phone each" },
  { id: "canasta", name: "Canasta", index: "C", suit: "diamond", about: "Rules for 4 players in 2 teams" },
];

const RECIPE_ORDER = [
  ["chana-pulao", "Instant Pot Chana Pulao"],
  ["tofu-scramble", "Tofu Scramble"],
  ["gnocchi", "Crispy Gnocchi"],
  ["tempeh-bowl", "Tempeh Grain Bowl"],
  ["panini", "Veggie Amul Panini"],
  ["enchiladas", "Bean & Cheese Enchiladas"],
];

const stat = (r, icon) => r.stats.find(([i]) => i === icon)?.[1] || "";
const minutes = r => (stat(r, "⏱").match(/\d+/) || [""])[0];

export function HomeScreen({ t, onNavigate }) {
  return (
    <Screen t={t}>
      <header style={{ maxWidth: 560, margin: "0 auto", padding: "calc(env(safe-area-inset-top) + 20px) 16px 4px", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <h1 style={{ ...display(46), margin: "6px 0 0", color: t.ink }}>Aadesh's App</h1>
        <div style={{ marginRight: -8 }}><ThemeToggle t={t} /></div>
      </header>
      <Content style={{ paddingTop: 0 }}>
        <SectionTitle t={t}>Games</SectionTitle>
        <Group t={t}>
          {GAMES.map(g => {
            const status = gameStatus(g.id);
            return (
              <Row key={g.id} onClick={() => onNavigate(`game-${g.id}`)} style={{ padding: "12px 12px 12px 14px", minHeight: 72 }}>
                <MiniCard t={t} index={g.index} suit={g.suit} w={36} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 17, fontWeight: 650, color: t.ink }}>{g.name}</div>
                  <div style={{ fontSize: 14, color: status ? t.blue : t.muted, marginTop: 2, fontWeight: status ? 600 : 400 }}>{status || g.about}</div>
                </div>
                <Icon name="chevron" size={18} style={{ color: t.muted }} />
              </Row>
            );
          })}
        </Group>

        <SectionTitle t={t}>Recipes</SectionTitle>
        <Group t={t}>
          {RECIPE_ORDER.map(([id, name]) => {
            const r = RECIPES[id];
            return (
              <Row key={id} onClick={() => onNavigate(`recipe-${id}`)} style={{ padding: "12px 12px 12px 14px", minHeight: 72 }}>
                <MiniCard t={t} index={minutes(r)} sub="min" w={36} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 17, fontWeight: 650, color: t.ink }}>{name}</div>
                  <div style={{ fontSize: 14, color: t.muted, marginTop: 2 }}>
                    {stat(r, "🍽").replace("~", "")}, {stat(r, "💪").replace("~", "").replace("g protein", " g protein")}
                  </div>
                </div>
                <Icon name="chevron" size={18} style={{ color: t.muted }} />
              </Row>
            );
          })}
        </Group>
      </Content>
    </Screen>
  );
}
