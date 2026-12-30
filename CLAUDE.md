# Aadesh's App (recipes + games)

Personal React/Vite web app. Owner: Aadesh Chordia (OSU M3), GitHub `chordia8`.

## Repo & deploy
- Local: `~/aadeshs-app` · GitHub: `chordia8/rummy-tracker` (branch `main`)
- Vercel auto-deploys on every push to `main` (live at aadeshs-app.vercel.app)
- Ship = `npm run build` passes → `git add -A && git commit -m "..." && git push`
- git identity: Aadesh Chordia <chordia8@gmail.com> (a machine email once broke Vercel deploys)

## Stack
- React 19 + Vite, no other runtime deps. Node 22.x. `npm run lint` is clean; keep it that way.
- Files: `src/App.jsx` (root: screen switch, theme), `src/theme.js` (tokens, type, input styles), `src/themeContext.js` (dark mode follows the phone's setting live; the toggle overrides only for the session (`app-theme` in sessionStorage)), `src/ui.jsx` (shared UI), `src/index.css` (global base; reads theme tokens as CSS variables), `src/Home.jsx`, `src/recipes/` (`data.js`, `RecipeView.jsx`), `src/games/` (`shared.jsx` tracker pieces, `status.js` home-screen progress, `LiverpoolRummy.jsx`, `Cabo.jsx`, `CanastaRules.jsx`, `judgement/` = `logic.js`, `parts.jsx`, `PositionChart.jsx`, `Replay.jsx`, `Live.jsx`, `Judgement.jsx`).
- Inline styles; every component takes `t` (theme) as a prop. Non-component exports go in `.js` files (fast-refresh lint rule).
- Navigation: a `screen` string in `App()` — `home`, `recipe-<id>`, `game-<id>`, `live`, `replay-link`. Home lists every game and recipe directly; back always returns to Home.
- Game state persists to localStorage (`liverpool-rummy-state`, `cabo-state`, `judgement-state`; Judgement also `judgement-round` for the round in progress and `judgement-history` for Past Games). Keep saved shapes backward compatible: Aadesh ships changes mid-game and reloads.

## What's in it
- Recipes (`RecipeView`): Crispy Gnocchi (`recipeData`), Tempeh Grain Bowl, Veggie Amul Cheese Panini, Bean & Cheese Enchiladas (`RECIPES` object). Features: overview list, collapsible steps, gather checklist, servings scaling, multiple simultaneous timers (one shared interval in `RecipeView`, sticky running-timers bar), alarm via shared `AudioContext` unlocked on first tap (required for iOS Safari). Recipe `stats` are keyed by emoji (`⏱ 🍽 💪`) as data only; the UI maps them to Time / Serves / Protein.
- Games: Liverpool Rummy, Cabo, Judgement (2–15 players, hit/bust, trump cycle) score trackers; Canasta rules page. Home shows "Round N of M in progress" per game (`games/status.js`).
- Uno No Mercy clock (`games/uno/`): one shared turn clock, one phone per player. Host sets names (2–10) and count up or time bank; "Invite" shares `/?clock=<id>` (adopted into `uno-clock-state` then URL cleaned). State is tiny and the whole thing is published to ntfy.sh on every tap (SSE `since=latest`; ntfy.sh gives each IP a burst of 60 requests refilling 1 per 5s, a table on one Wi-Fi shares it, so no steady polling: reconnects back off, fallback poll only every 15s while the stream is down); ordering by (n, ts, by), highest wins. Time is never compared across phones: each phone times the running turn from receipt, the acting phone credits elapsed. Actions: Done, Reverse (acts as skip at 2 players), Skip, Skip all, knock out at 25, win, undo, pause. Chimes when the turn lands on you, screen wake lock on.
- Judgement live link: "Live" makes a share link `/?live=<id>` (screen `live`, `JudgementLive`). The scorer's phone POSTs a snapshot (`packLiveState`, v:1) to the public relay ntfy.sh on every change; viewers subscribe over SSE and keep the newest `ts`. No backend or account; ntfy caps messages at 4 KB and keeps them 12h. Viewer page is read-only; one scorekeeper per link.
- Judgement extras: `JudgementPositionChart` (bump chart, tap name = highlight, drag = replay a round) on scorer, viewer, final and replay screens; "Edit names" and "End game early" (confirm; drops the unscored round; Final scores offers Resume, same gameId so Past Games is replaced) mid-game; tied ranks shown as T1 (`withTiedRanks`). Finished games auto-save to Past games (setup screen) and "Share replay" makes a self-contained link `/#replay=<z|j><base64url>` (deflate JSON `{v,id,t,cfg,n,s}`, decoded in `decodeReplay`). Bids/hit-bust are derived from scores (`judgementBidFromScore`: ±5 = bid 0, ±10N = bid N, positive = hit). Number inputs use `inputMode="numeric"` for the iOS number pad.
- iPhone Home Screen app: Aadesh runs it as a Home Screen web app, which iOS gives its own localStorage, separate from Safari. Links tapped elsewhere (Notes, Messages) open in Safari, not the app, and deleting the Home Screen icon erases the app's data. So Past games has "Add from link": paste one or many replay links (`replayCodesIn`) to import inside the app. No Safari-only note on replay pages (Aadesh asked for it removed).
- Icons: `public/apple-touch-icon.png` (180px) and `public/icon.png` (512px), an ace of spades on card-back blue, full-bleed (iOS rounds the corners). iOS never refreshes an existing Home Screen icon; it has to be removed and re-added.

## Design standard ("Card stock")
- Look: playing-card vernacular. White card surfaces on a grey table (`t.table` #ECECE7, `t.card` #FFF), black ink, card red `t.red` for hearts/diamonds, negative scores and destructive actions, card-back blue `t.blue` for primary actions and selection, green for hit/success/live. Dark mode is a night table (green-black felt, dark cards), its own tokens, not an inverted light theme.
- Type: one family, Archivo (Google Fonts, variable width). Body at normal width; titles and every number use `display(size)` from `theme.js` (condensed 72%, weight 800, tabular figures). Sentence case everywhere. No all-caps labels, no "→" on buttons, no "A · B" middle-dot strings; use commas or separate elements.
- Signature: the mini playing card (`MiniCard`): game initial + suit pip on Home, recipe minutes, round strips (played = filled, current = blue outline, upcoming = faint), the trump card in Judgement, Past games dates. Suits are SVG (`Pip`), never ♥/♦ text (iOS turns them into emoji). Icons come from the `Icon` set in `ui.jsx`; no emoji in UI chrome (emoji inside recipe text is content and stays).
- Layout: left-aligned, max width 560, 16px gutters. Lists are one `Group` surface with hairline-separated `Row`s, not a card per item. Radii: surfaces 14, buttons 10, inputs 8. No drop shadows except bottom sheets.
- Score trackers (Liverpool Rummy is the reference): sticky `TopBar` (back, title, round counter subtitle, theme toggle) → equal-width action row with Rules (toggles) and red Restart, only during a game (Judgement adds Live) → inline `RulesPanel` under the header → `ConfirmSheet` bottom sheet before anything destructive → entry rows in seat order with numeric inputs → primary blue button (Back secondary beside it) → scoreboard sorted best first (lowest first when low wins) → final screen leads with a "<name> wins" line, then standings. Use `GameHeader`, `PlayerSetup`, `ScoreEntry`, `ScoreTable`, `Standings`, `WinnerLine` from `games/shared.jsx`; number choices use `NumberPicker` (portrait card chips).
- Motion: only bottom sheets slide up, the timer toast drops in, and the swipe nav (`src/swipe.js`: page follows the finger, slides out, next page slides in; right = back, left = forward through in-app history in `App`); press feedback via `.press`. `prefers-reduced-motion` is respected.
- Chart palette (`POSITION_COLORS`) was re-validated with the dataviz validator against `t.card` in both modes. If card surfaces change, re-run it.

## How to work with Aadesh
- Decide and build without checking in: pick designs, file splits and implementation details yourself, then test and ship. Only ask before something irreversible to his saved data, or for a card-game house rule you can't find.
- Make targeted edits. Run `npm run build` (and `npm run lint`) after each step; the app must work after every step.
- Mobile-first (he uses it on his iPhone). Test at 375px in light and dark. Use `type="search"` on text inputs to stop iOS autofill.
- Keep replies short. When he needs to run something, give exact single-line commands with real values, no placeholders.
- Don't claim game rules confidently without checking; he'll catch it.
- Commit and push when a change is done and the build passes (that's how he ships).
