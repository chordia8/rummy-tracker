# Uno clock relay

A small Cloudflare Worker with one Durable Object per table. Phones connect over
WebSocket to `wss://<worker>/t/<table id>`; every state a phone sends is stored
(newest wins) and forwarded to the other phones. Free plan, no secrets.

Deployed as Worker `uno-clock-relay` (SQLite Durable Object `Table`, binding `TABLE`, migration tags v1 Table, v2 Board for Judgement live at `/j/<id>?k=<key>`) at
`wss://uno-clock-relay.chordia8.workers.dev`, which `UNO_WS` in `src/games/uno/logic.js` points at.
It is not connected to git: after editing `src/index.js`, re-upload it (Cloudflare connector or `wrangler deploy`).

Local test: `cd relay && npm install && npx wrangler dev --port 8787`.
