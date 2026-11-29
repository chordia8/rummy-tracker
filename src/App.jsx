import { useState } from "react";
import { THEMES } from "./theme";
import { RECIPES } from "./recipes/data";
import { HomeScreen } from "./Home";
import { RecipesHub } from "./recipes/RecipesHub";
import { RecipeView } from "./recipes/RecipeView";
import { GamesHub } from "./games/GamesHub";
import { LiverpoolRummy } from "./games/LiverpoolRummy";
import { Cabo } from "./games/Cabo";
import { CanastaRules } from "./games/CanastaRules";
import { Judgement } from "./games/judgement/Judgement";
import { JudgementLive } from "./games/judgement/Live";
import { JudgementReplayLink } from "./games/judgement/Replay";
import { LIVE_ID_FROM_URL, REPLAY_CODE_FROM_URL } from "./games/judgement/logic";

// ─── ROOT APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [screen, setScreen] = useState(LIVE_ID_FROM_URL ? "live" : REPLAY_CODE_FROM_URL ? "replay-link" : "home");
  const t = THEMES[darkMode ? "dark" : "light"];

  return (
    <div style={{ position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Lora:wght@400;600&display=swap');
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes toastIn { from { opacity: 0; transform: translateX(-50%) translateY(-20px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
        * { box-sizing: border-box; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
      `}</style>
      <button onClick={() => setDarkMode(d => !d)} style={{
        position: "fixed", top: 16, right: 16, zIndex: 1000,
        background: t.bgCard, border: `1px solid ${t.border}`,
        borderRadius: "50%", width: 40, height: 40,
        fontSize: "18px", cursor: "pointer", display: "flex",
        alignItems: "center", justifyContent: "center",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
      }}>{t.toggleIcon}</button>

      {screen === "home" && <HomeScreen t={t} onNavigate={setScreen} />}
      {screen === "recipes" && <RecipesHub t={t} onBack={() => setScreen("home")} onSelectRecipe={id => setScreen(`recipe-${id}`)} />}
      {screen === "recipe-gnocchi" && <RecipeView t={t} onBack={() => setScreen("recipes")} recipe={RECIPES["gnocchi"]} />}
      {screen === "recipe-tempeh-bowl" && <RecipeView t={t} onBack={() => setScreen("recipes")} recipe={RECIPES["tempeh-bowl"]} />}
      {screen === "recipe-panini" && <RecipeView t={t} onBack={() => setScreen("recipes")} recipe={RECIPES["panini"]} />}
      {screen === "recipe-enchiladas" && <RecipeView t={t} onBack={() => setScreen("recipes")} recipe={RECIPES["enchiladas"]} />}
      {screen === "games" && <GamesHub t={t} onBack={() => setScreen("home")} onSelectGame={id => setScreen(`game-${id}`)} />}
      {screen === "game-rummy" && <LiverpoolRummy t={t} onBack={() => setScreen("games")} />}
      {screen === "game-cabo" && <Cabo t={t} onBack={() => setScreen("games")} />}
      {screen === "game-canasta" && <CanastaRules t={t} onBack={() => setScreen("games")} />}
      {screen === "game-judgement" && <Judgement t={t} onBack={() => setScreen("games")} />}
      {screen === "live" && <JudgementLive t={t} id={LIVE_ID_FROM_URL} />}
      {screen === "replay-link" && (
        <JudgementReplayLink t={t} code={REPLAY_CODE_FROM_URL}
          onExit={() => { window.history.replaceState(null, "", "/"); document.title = "Aadesh's App"; setScreen("home"); }} />
      )}
    </div>
  );
}
