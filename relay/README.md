# Uno clock relay

A small Cloudflare Worker with one Durable Object per table. Phones connect over
WebSocket to `wss://<worker>/t/<table id>`; every state a phone sends is stored
(newest wins) and forwarded to the other phones. Free plan, no secrets.

Deploy: https://deploy.workers.cloudflare.com/?url=https://github.com/chordia8/rummy-tracker/tree/main/relay

Then put the worker's address (`wss://uno-clock-relay.<account>.workers.dev`) in
`UNO_WS` in `src/games/uno/logic.js`. While it is empty the app uses ntfy.sh.

Local test: `cd relay && npm install && npx wrangler dev --port 8787`.
