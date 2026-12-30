import { useState, useLayoutEffect, useRef } from "react";
import { THEMES } from "./theme";
import { ThemeContext, loadDarkMode, saveDarkMode, clearDarkMode } from "./themeContext";
import { RECIPES } from "./recipes/data";
import { HomeScreen } from "./Home";
import { RecipeView } from "./recipes/RecipeView";
import { LiverpoolRummy } from "./games/LiverpoolRummy";
import { Cabo } from "./games/Cabo";
import { CanastaRules } from "./games/CanastaRules";
import { Judgement } from "./games/judgement/Judgement";
import { JudgementLive } from "./games/judgement/Live";
import { JudgementReplayLink } from "./games/judgement/Replay";
import { UnoClock } from "./games/uno/UnoClock";
import { useSwipeNav } from "./swipe";
import { LIVE_ID_FROM_URL, LIVE_KEY_FROM_URL, REPLAY_CODE_FROM_URL } from "./games/judgement/logic";
import { UNO_ID_FROM_URL } from "./games/uno/logic";

// ─── ROOT APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [darkMode, setDarkMode] = useState(loadDarkMode);
  // Screen plus in-app history, so a swipe can go back and forward.
  const [nav, setNav] = useState(() => ({ screen: UNO_ID_FROM_URL ? "game-uno" : LIVE_ID_FROM_URL ? "live" : REPLAY_CODE_FROM_URL ? "replay-link" : "home", back: [], fwd: [] }));
  const { screen } = nav;
  const setScreen = next => setNav(n => (next === n.screen ? n : { screen: next, back: [...n.back, n.screen], fwd: [] }));
  const goBack = () => setNav(n => (n.back.length ? { screen: n.back.at(-1), back: n.back.slice(0, -1), fwd: [n.screen, ...n.fwd] } : n));
  const goForward = () => setNav(n => (n.fwd.length ? { screen: n.fwd[0], back: [...n.back, n.screen], fwd: n.fwd.slice(1) } : n));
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


  // Switching the phone between light and dark updates the app right away.
  useLayoutEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const onChange = e => { clearDarkMode(); setDarkMode(e.matches); };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const toggle = () => setDarkMode(d => { saveDarkMode(!d); return !d; });
  // Back buttons step back through history when it leads home, else jump home.
  const home = () => setNav(n => (n.back.at(-1) === "home"
    ? { screen: "home", back: n.back.slice(0, -1), fwd: [n.screen, ...n.fwd] }
    : { screen: "home", back: [...n.back, n.screen], fwd: [] }));
  const pageRef = useRef(null);
  const enter = useSwipeNav(pageRef, { canBack: nav.back.length > 0, canForward: nav.fwd.length > 0, onBack: goBack, onForward: goForward });
  useLayoutEffect(() => { window.scrollTo(0, 0); enter(); }, [screen]); // eslint-disable-line react-hooks/exhaustive-deps
  const recipeId = screen.startsWith("recipe-") ? screen.slice(7) : null;

  return (
    <ThemeContext.Provider value={{ dark: darkMode, toggle }}>
      <div style={{ overflowX: "clip" }}>
      <div ref={pageRef} style={{ minHeight: "100vh", background: t.table }}>
      {screen === "home" && <HomeScreen t={t} onNavigate={setScreen} />}
      {recipeId && RECIPES[recipeId] && <RecipeView key={recipeId} t={t} onBack={home} recipe={RECIPES[recipeId]} />}
      {screen === "game-rummy" && <LiverpoolRummy t={t} onBack={home} />}
      {screen === "game-cabo" && <Cabo t={t} onBack={home} />}
      {screen === "game-canasta" && <CanastaRules t={t} onBack={home} />}
      {screen === "game-judgement" && <Judgement t={t} onBack={home} />}
      {screen === "game-uno" && <UnoClock t={t} onBack={home} />}
      {screen === "live" && <JudgementLive t={t} id={LIVE_ID_FROM_URL} pub={LIVE_KEY_FROM_URL} />}
      {screen === "replay-link" && (
        <JudgementReplayLink t={t} code={REPLAY_CODE_FROM_URL}
          onExit={() => { window.history.replaceState(null, "", "/"); document.title = "Aadesh's App"; setNav({ screen: "home", back: [], fwd: [] }); }} />
      )}
      </div>
      </div>
    </ThemeContext.Provider>
  );
}
