# Aadesh's App (recipes + games)

Personal React/Vite web app. Owner: Aadesh Chordia (OSU M3), GitHub `chordia8`.

## Repo & deploy
- Local: `~/aadeshs-app` · GitHub: `chordia8/rummy-tracker` (branch `main`)
- Vercel auto-deploys on every push to `main` (live at aadeshs-app.vercel.app)
- Ship = `npm run build` passes → `git add -A && git commit -m "..." && git push`
- git identity: Aadesh Chordia <chordia8@gmail.com> (a machine email once broke Vercel deploys)

## Stack
- React 19 + Vite, no other runtime deps. Node 22.x.
- Almost everything lives in `src/App.jsx` (~2,000 lines). Inline styles; theme tokens in `THEMES` (light = warm cream/brown, dark = navy/gold). Every component takes `t` (theme) as a prop.
- Navigation: a `screen` string in `App()` — `home`, `recipes`, `games`, `recipe-<id>`, `game-<id>`.
- Game state persists to localStorage (`liverpool-rummy-state`, `cabo-state`, `judgement-state`; Judgement also `judgement-round` for the round in progress and `judgement-history` for Past Games). Keep saved shapes backward compatible: Aadesh ships changes mid-game and reloads.

## What's in it
- Recipes (`RecipeView`): Crispy Gnocchi (`recipeData`), Tempeh Grain Bowl, Veggie Amul Cheese Panini, Bean & Cheese Enchiladas (`RECIPES` object). Features: overview dropdown, collapsible steps, gather checklist, ingredient scaling, multiple simultaneous timers (one shared interval in `RecipeView`), alarm via shared `AudioContext` unlocked on first tap (required for iOS Safari).
- Games: Liverpool Rummy, Cabo, Judgement (2–15 players, hit/bust, trump cycle) score trackers; Canasta rules page.
- Judgement live link: "📡 Live" makes a share link `/?live=<id>` (screen `live`, `JudgementLive`). The scorer's phone POSTs a snapshot to the public relay ntfy.sh on every change; viewers subscribe over SSE and keep the newest `ts`. No backend or account; ntfy caps messages at 4 KB and keeps them 12h. Viewer page is read-only; one scorekeeper per link.
- Judgement extras: `JudgementPositionChart` (bump chart, validated data-viz palette, tap name = highlight, drag = replay a round) on scorer, viewer, final and replay screens; "Edit names" and "End game early" (confirm; drops the unscored round; Final Scores offers Resume, same gameId so Past Games is replaced) mid-game; tied ranks shown as T1 (`withTiedRanks`). Finished games auto-save to Past Games (start screen) and "Share replay" makes a self-contained link `/#replay=<z|j><base64url>` (deflate JSON `{v,id,t,cfg,n,s}`, decoded in `decodeReplay`). Bids/hit-bust are derived from scores (`judgementBidFromScore`: ±5 = bid 0, ±10N = bid N, positive = hit). Number inputs use `inputMode="numeric"` for the iOS number pad.

## Design standard
Liverpool Rummy is the reference for every score tracker: sticky header with subtitle + round counter → centered gold "Rules" and red "Restart" buttons (only during an active game) → inline rules dropdown under the header → confirm modal on restart → scoreboard sorted by score, highest first. New screens should match existing patterns without being told.

## How to work with Aadesh
- Plan first: agree on the design in conversation before writing code, then build, then iterate on his feedback.
- Make targeted edits; never rewrite App.jsx wholesale. Run `npm run build` after each step; the app must work after every step.
- Splitting App.jsx into files is fine if it helps, but propose it first.
- Mobile-first (he uses it on his iPhone). Use `type="search"` on text inputs to stop iOS autofill.
- Keep replies short. When he needs to run something, give exact single-line commands with real values, no placeholders.
- Don't claim game rules confidently without checking; he'll catch it. Ask about house rules.
- Commit and push when a change is done and the build passes (that's how he ships).
