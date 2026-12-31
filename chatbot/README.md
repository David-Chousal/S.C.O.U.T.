# S.C.O.U.T. chat proxy

A tiny [Cloudflare Worker](https://developers.cloudflare.com/workers/) that powers **Fred**, the
chat widget on the public site (<https://scoutscu.com>). It is the **only** place the Groq API key
lives — the static site never sees it. Live at `https://scout-chat.scout1.workers.dev` since
2026-08-17. The console's own Fred is separate code
([`console/worker/assistant/`](../console/README.md#fred-the-assistant)).

```
browser (chat widget)  ──POST──►  this Worker  ──►  Groq API
                                       │
                                       └── fetches chat-context.txt (the Hub + core docs)
                                           from the published site, injected as the system prompt
```

The knowledge is the published `chat-context.txt`, regenerated on every site publish, so the bot
stays current without redeploying the Worker. It is cut to about 9,000 characters (1,800 per
document) to fit Groq's free-tier rate limit, so Fred sees the start of the first few documents
listed in `_CHAT_DOCS` in [`build.py`](../analytics/telemetry/site/build.py), not the whole Hub.

## Deploy

No workflow deploys this Worker: after changing `worker.js` or `wrangler.toml`, run
`wrangler deploy` from `chatbot/`, signed in to the team's Cloudflare account. The key is set once.

```bash
npm install -g wrangler          # or: npx wrangler ...
cd chatbot
wrangler login                   # opens a browser to authorize
wrangler secret put GROQ_API_KEY # paste the Groq key when prompted (NEVER commit it)
wrangler deploy
```

`wrangler deploy` prints the Worker URL.

## Wire it to the site

The site calls the URL in `CHAT_ENDPOINT` in
[`analytics/telemetry/site/layout.py`](../analytics/telemetry/site/layout.py), already set to the
live Worker. Change it only if the Worker's address changes; the site redeploys on merge.

If the site's domain changes, update `ALLOWED_ORIGIN` and `CONTEXT_URL` in `wrangler.toml` and
`wrangler deploy` again.

## Security

- The Groq key is a Cloudflare **secret** (`wrangler secret put`), never in this repo or in the
  browser. `wrangler.toml` holds only non-secret config.
- **Rotate the key** in the Groq console if it was ever shared in plaintext (chat, email, a paste).
- The Worker accepts only POST, and its CORS header lets only pages on `ALLOWED_ORIGIN` read the
  reply. That is a browser rule: it does not stop a script calling the Worker directly, and the
  Worker has no rate limit of its own beyond Groq's.
- It keeps the last 8 messages at 2,000 characters each, and asks the model to answer only from the
  provided knowledge.

## Config (wrangler.toml `[vars]`)

| Var | Meaning |
|---|---|
| `CONTEXT_URL` | URL of the published `chat-context.txt` (`https://scoutscu.com/chat-context.txt`) |
| `ALLOWED_ORIGIN` | Site origin allowed to call the Worker (CORS), `https://scoutscu.com` |
| `MODEL` | Groq model id (default `openai/gpt-oss-120b`) |
| `GROQ_API_KEY` | **secret** — set via `wrangler secret put`, not here |
