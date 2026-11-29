import { useState, useEffect, useLayoutEffect } from "react";
import { THEMES } from "./theme";
import { ThemeContext, loadDarkMode, saveDarkMode } from "./themeContext";
import { RECIPES } from "./recipes/data";
import { HomeScreen } from "./Home";
import { RecipeView } from "./recipes/RecipeView";
import { LiverpoolRummy } from "./games/LiverpoolRummy";
import { Cabo } from "./games/Cabo";
import { CanastaRules } from "./games/CanastaRules";
import { Judgement } from "./games/judgement/Judgement";
import { JudgementLive } from "./games/judgement/Live";
import { JudgementReplayLink } from "./games/judgement/Replay";
import { LIVE_ID_FROM_URL, REPLAY_CODE_FROM_URL } from "./games/judgement/logic";

// ─── ROOT APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [darkMode, setDarkMode] = useState(loadDarkMode);
  const [screen, setScreen] = useState(LIVE_ID_FROM_URL ? "live" : REPLAY_CODE_FROM_URL ? "replay-link" : "home");
  const t = THEMES[darkMode ? "dark" : "light"];

  // Expose the theme to global CSS (dividers, focus ring, page background).
  useLayoutEffect(() => {
    const root = document.documentElement;
    for (const key of ["table", "card", "sunk", "ink", "muted", "line", "lineStrong", "blue", "red"]) {
      root.style.setProperty(`--${key.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}`, t[key]);
    }
    root.dataset.theme = t.mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.table);
  }, [t]);

  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  const toggle = () => setDarkMode(d => { saveDarkMode(!d); return !d; });
  const home = () => setScreen("home");
  const recipeId = screen.startsWith("recipe-") ? screen.slice(7) : null;

  return (
    <ThemeContext.Provider value={{ dark: darkMode, toggle }}>
      {screen === "home" && <HomeScreen t={t} onNavigate={setScreen} />}
      {recipeId && RECIPES[recipeId] && <RecipeView key={recipeId} t={t} onBack={home} recipe={RECIPES[recipeId]} />}
      {screen === "game-rummy" && <LiverpoolRummy t={t} onBack={home} />}
      {screen === "game-cabo" && <Cabo t={t} onBack={home} />}
      {screen === "game-canasta" && <CanastaRules t={t} onBack={home} />}
      {screen === "game-judgement" && <Judgement t={t} onBack={home} />}
      {screen === "live" && <JudgementLive t={t} id={LIVE_ID_FROM_URL} />}
      {screen === "replay-link" && (
        <JudgementReplayLink t={t} code={REPLAY_CODE_FROM_URL}
          onExit={() => { window.history.replaceState(null, "", "/"); document.title = "Aadesh's App"; setScreen("home"); }} />
      )}
    </ThemeContext.Provider>
  );
}
