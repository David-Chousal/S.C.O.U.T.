# S.C.O.U.T. Console

The team's signed-in console: a [Cloudflare Worker](https://developers.cloudflare.com/workers/)
with a [D1](https://developers.cloudflare.com/d1/) database, and a front end built on the **COR
design system in Tideline colour**. Decided in
[ADR-0012](../docs/decisions/0012-authenticated-console.md). Phase A came with
[SCO-198](https://linear.app/scout1/issue/SCO-198), the COR front end with
[SCO-238](https://linear.app/scout1/issue/SCO-238).

**Live at <https://console.scoutscu.com>** since 2026-10-26, on that address since 2026-10-30. The
old <https://scout-console.scout1.workers.dev> address sends browsers there and still takes
shore-station pushes. A merge to `main` that touches `console/` tests, migrates and deploys it
([Automatic deploy](#automatic-deploy-on-merge-to-main)).

The public site (<https://scoutscu.com>) is a separate static GitHub Pages site. It links here but
never calls this Worker and holds no secret.

```
browser (team) ──sign in──►  Worker ─┬─ /api/*         JSON API          (worker/api.js)
                                     ├─ /auth/*        GitHub, Google    (worker/oauth.js)
                                     ├─ /api/device/*  shore station     (worker/device.js) ◄── the S3 over WiFi, or sync_console.py
                                     ├─ /api/v1/*      REST API          (worker/rest.js)
                                     └─ everything else: web/out, the static front end,
                                        each page given a fresh script nonce + CSP (worker/assets.js)
                                     D1: accounts, buoys, settings, stations, readings, audit log and more (migrations/)
                                     R2: backups, reports, report images, field photos (worker/storage.js)
```

## Layout

| Folder | What |
|---|---|
| `worker/` | The Worker: JSON API, OAuth, device API, static assets. Plain ES modules, no build |
| `worker/assistant/` | Fred, the assistant ([ADR-0013](../docs/decisions/0013-console-assistant-fred.md)): model interface, tools, confirm, brief |
| `worker/alerts/` | Email alerts and the weekly summary ([ADR-0015](../docs/decisions/0015-console-email-alerts.md)) |
| `migrations/` | D1 schema, `0001-init.sql` to `0024-field-log.sql`, applied in order |
| `scripts/` | Fred's knowledge build, the first-admin script, Fred's eval run |
| `test/` | Worker tests on Node's built-in SQLite (`npm test`) |
| `web/` | The front end: Next.js 16 / React 19, **static export** to `web/out`, served by the Worker |
| `web/design/tokens.json` | COR's token structure valued from Tideline, written by `scripts/export_console_tokens.py` |

## Pages

The menu groups them as Monitor (Dashboard, Fleet, Stations, Readings, Activity), Produce (Reports)
and Manage (Team, Settings, Developer), with Help at the foot
([ADR-0019](../docs/decisions/0019-console-design-contract.md)). On phones a bottom bar holds
Dashboard, Fleet, Readings, Activity and More.

| Page | Who can change it | What it is |
|---|---|---|
| Dashboard | members and admins; guests view | Every metric over one time range. [More below](#dashboard) |
| Fleet | admin (add, disconnect, delete); members (log a visit) | A row per buoy, refreshed every 30 s: how often it transmits, last heard, next packet, battery, 7-day readings and status (Live, Late, Silent, Not heard, Disconnected). The ⋯ menu opens the buoy's page, readings and settings, logs a visit, or disconnects it. A disconnected buoy's packets are accepted but not stored and no station is sent its settings; adding the same ID reconnects it, and its row's trash key deletes it with its settings, readings and field log |
| Buoy page | members (settings, heat stress, log) | `/fleet/?buoy=N`, titled with the buoy's name, with tabs **Overview** (the last 7 days of its main measures, then its setup), **Settings**, **Heat stress**, **Log** ([Field log](#field-log)), **Firmware** and **Activity**. [Settings and heat stress](#buoy-settings-and-heat-stress) |
| Stations | admin | A row per shore station, refreshed every 30 s: name, last seen, status. The ⋯ menu has **Info** (token status, last check-in, the buoys it answers and why, the buoys it heard in 24 h), **Assign buoys**, **Change WiFi** and **Revoke**; a revoked station can be deleted. **Add station** shows its token once, then watches for the first check-in. A warning names any connected buoy that no station answers |
| Readings | (read only) | Each buoy's readings, newest first, loaded 100 at a time and further back on demand, with a time range, sorting and quality marks. `?buoy=N` opens one buoy |
| Activity | (read only) | The audit log: every change, who, what, before → after, grouped by day and filtered by any number of types and people (the choices are kept in the address). Sign-ins are hidden unless asked for |
| Reports | members save and make CSVs; everyone previews and prints | The report builder. [More below](#reports) |
| Team | admin | People with a real account (not self-signed-up guests): role, last active, and a ⋯ menu with **Reset link**, **Turn off two-factor** (see [Two-factor sign-in](#two-factor-sign-in)) and **Remove**. Remove disables the account and signs it out everywhere; it is not deleted, since the audit log refers to people. To bring someone back, invite the same email: the account returns with the invite's role and without its old password or sign-in links. You cannot remove yourself, and lowering your own role from admin asks first, since only another admin can give it back. **Invite** [emails](#email-invites-and-reset-links-one-time-needs-the-account-owner) the person a single-use link, valid 7 days; **Copy link** in the same dialog is the second way to send it, and the link is shown outright only when the email could not go out |
| Settings | yourself | **Account** ([Your account](#your-account)), **Notifications** ([Email alerts](#email-alerts)) and **This browser** (theme, table density, reduced motion, UTC or local times, automatic refresh, start page, keyboard shortcuts, reset), kept in this browser's storage |
| Developer | everyone; System is admins only | **Start:** a curl, Python or JavaScript script for the buoy and dates you pick, and a Run key that shows the real reply. **Tokens:** name, expiry (7, 30, 90 or 365 days, or never) and the scopes your role can use (`read:telemetry`, `write:settings`, `write:firmware`); shown once, stored hashed, replaceable, revocable. **API reference:** every endpoint, drawn from `openapi.json`. **System:** R2 use against the console's ceilings, the newest backup with a warning when one is missed, and Fred's use today |
| Ask Fred (top bar) | members and admins confirm changes; guests ask only | The assistant ([below](#fred-the-assistant)), a resizable panel docked on the right; a full-screen sheet on phones |
| Help | (read only) | Task-first guide: how data reaches the console, connecting a shore station, adding a buoy, changing its settings, troubleshooting, roles, shortcuts and the API |
| Sign in, invite, reset | — | Google, GitHub or password, or **Sign in as guest**. A provider's key shows only when it is set up. The ocean video beside the form (`web/public/login/`) is cut by `web/scripts/build-login-video.py` |
| Privacy | — | `/privacy/`: what the console keeps, for how long, and who handles it (Cloudflare, Resend, Google and GitHub, Gemini for Fred). Readable signed out; Google requires it for Google sign-in. **Every period it states is what the Worker does: change the code, change the page in the same PR** |
| Terms | — | `/terms/`: who may use the console, fair use, that readings are prototype research data and not for navigation or safety, that Fred can be wrong, and no promise of availability |

Old addresses forward: `/audit/` and `/developer/?tab=audit` to Activity, `/account/` to Settings →
Account, `/settings/?buoy=N` to the buoy's page.

### Dashboard

- **Range:** 24 h, 7 d, 30 d, 90 d, 1 y, All or custom, remembered per browser (7 d by default). All
  loads up to 50,000 readings a buoy and says so if cut. Heat stress keeps CRW's fixed 12 weeks.
- **Overview**, the built-in view, has **Fleet status** (six headline numbers, then each buoy's last
  contact, packets, heat stress and flags), **Every metric** (a tile per measured column: newest
  value, change, sparkline, median and IQR, trend, quality chip), the water-temperature trend, heat
  stress and the latest readings. A metric's name opens its full analysis.
- **Quality checks** follow IOOS QARTOD (gross range, spike, rate of change, flat line, and clipping
  for the acoustic columns). The limits in `web/src/lib/dashboard/metric-profiles.ts` are first-pass
  values to tune on real data. Failed values are left out of the statistics.
- **Trends** are a Theil–Sen slope with a Mann–Kendall test (`web/src/lib/dashboard/stats.ts`), run
  within each transmit hour (Seasonal Kendall) over two weeks or less and on daily medians beyond
  that, so a steady daily cycle does not read as a trend.
- **Housing seal** shows the humidity alarm flags; the %RH value stays on the SD card.
- **Views:** the team's shared views and your own. **Customize** (key E) adds, moves, resizes and
  removes bays; saving the Overview makes your own copy. Silence over 26 hours shows as a gap.

### Buoy settings and heat stress

- **Settings:** the buoy's name and its **eight remote settings** (transmit count, slot phase,
  reading interval, hydrophone clip, power thresholds, conserve spacing, humidity alert; the
  registry is `firmware/lib/scout_settings`), in cards for schedule, sampling, battery and housing.
  Battery thresholds are shown and typed in volts; the buoy is still sent millivolts. Each shows Pending until the settings digest in a v5
  packet confirms it. Changing the transmit count first shows the estimated battery life before and
  after. Remote settings have never been run on a real buoy.
- **Heat stress** ([ADR-0017](../docs/decisions/0017-console-heat-stress.md)): NOAA Coral Reef
  Watch's method on the buoy's own temperature, a port of `analytics/telemetry/bleaching.py`. It
  needs the site's **MMM** (°C): **Look up from NOAA** works it out for the buoy's position from
  CRW's 5 km product (MMM = CRW SST − CRW HotSpot), or type it by hand. A day's mean needs half of
  that day's transmits. A buoy with no MMM says so. Its current numbers and
  charts come first, then the position and MMM.

### Reports

A builder ([plan](../docs/engineering/console-report-builder-plan.md)) around a live preview of real
pages (Letter or A4).

- **Report-wide settings:** buoys, time range (the Dashboard's presets or custom), UTC or local time,
  page size. A block can override its buoys and range.
- **Blocks:** Title, Text (with merge fields such as `{buoys}` and `{period}`), Key figures, Time
  series, Summary table, Readings table, Heat stress, Buoy health, Alerts in range, Field log, Image,
  Page break and Divider.
- **Output:** **Download PDF** is built in the browser with `@react-pdf/renderer` (loaded only when
  pressed; its fonts are cut by `web/scripts/build-report-fonts.py`). **Print** uses the browser.
  Neither stores anything. **CSV** is stored in R2 for 2 days behind a link that works for an hour
  without a session: 20 a day per person, at most 50,000 rows, with formula-like cells neutralised.
- **Templates and saved reports** are in D1: five built-in templates, the team's and your own. The
  left panel's **Templates** tab lists them; a click uses one and keeps the buoys and dates. It asks
  first when the report has been customized or is a saved report. A saved template's ⋯ deletes it or,
  for admins, makes a team one the default. **Saved reports** open from the toolbar's ⋯. Unsaved work is kept as a draft in the browser, and the
  page's link carries the report, buoys, range and time zone.
- **Images:** PNG or JPEG up to 1 MB, uploaded by members.

**Roles.** *Guest* sees every page and the same controls as everyone else, but changes nothing: a
control they cannot use says why when pressed. *Member* also changes buoy settings, writes the field
log, and makes reports, dashboards, API tokens and email alerts. *Admin* also manages people, buoys,
stations, file storage, firmware uploads and the default report template. The Worker checks the role on
every write ([`worker/roles.js`](worker/roles.js)); the front end's `can()`
([`web/src/lib/session.tsx`](web/src/lib/session.tsx)) only mirrors it.

**Sign-in.** Accounts are **invite-only**. The one exception is the first admin, named by
`BOOTSTRAP_ADMIN_EMAIL`, which works only while the database has no users. OAuth trusts only a
verified email, and an invite accepted through GitHub or Google must match the invited email.

**Sign in as guest** (since 2026-10-30, [`worker/guests.js`](worker/guests.js); email proven since 2026-12-10).
Anyone can open a view-only guest account without an invite, but **every guest proves the email**:
either **Google or GitHub** from the guest card (`/auth/<provider>?guest=1`; the flag rides the
OAuth state cookie, so a stranger becomes a guest there and is still turned away from the team's
own sign-in), or a **name and an email, then a 6-digit code** emailed through Resend
(`/api/guest/code`, then `/api/guest`). A code lasts 10 minutes and 5 tries, only the newest one
per address works, and it is stored as a SHA-256 hash, never in a log or the audit log (which keeps
the address masked). Limits: one network can start five guest sign-ins per 15 minutes (codes and
Google/GitHub alike), one address gets three codes per 15 minutes, and the console sends at most
`GUEST_CODE_DAILY_CAP` (20) codes a day; without email set up, or over the cap, the form points to
Google or GitHub. The guest still gets no real account: an email that already belongs to a team
account is refused (a team member who picks Google on the guest card simply signs in as
themselves); **other people's emails are masked** for guests (`i•••@scout.test`, applied to every
API reply); the account **can never be promoted** or given a reset link, and stays a guest when
Google or GitHub is linked to it later; an invite for the same email takes it over and ends every
session opened as a guest. They are visitors, not team members, so the Team page does not list
them (since 2026-11-04; invited guests are listed). D1 migrations: `0003-guest-sign-in.sql` adds the
`self_signup` column; `0021-guest-email-codes.sql` adds `guest_codes` and signs out every guest whose
email was never proven.

## The design: COR, adapted

The front end adopts COR's design system (rails and bays instead of cards, keys you press,
signal meters for freshness, a red key and a one-click confirm dialog for destructive actions, a
12-column grid, a bottom
bar on phones) and adapts it:

- **Colour is Tideline's.** `scripts/export_console_tokens.py` computes every colour from the
  site's tokens (`analytics/telemetry/site/theme/tokens.py`): stone ground and lagoon accent by
  day, Tideline's status hues and Okabe–Ito series. The night theme's neutrals are the console's
  own charcoal greys, set in the script (`_CHARCOAL`).
  `analytics/telemetry/tests/test_console_tokens.py` fails on drift or on any text pair under
  WCAG AA in either theme. Then `cd web && npm run tokens` writes `src/styles/tokens.css`;
  `tokens-css-test.ts` fails if that file is edited by hand.
- **Type is Tideline's:** DM Sans and JetBrains Mono, self-hosted (OFL licences beside the files).
- **Only tokens in the CSS.** The same script writes the type scale (`--type-display`, `-value`,
  `-page`, `-title`, `-body` with `-medium` and `-strong`, `-small` with `-medium`, `-label`, `-mono`; brand
  art `-wordmark` and `-hero`; and the report page's paper scale `--type-print-*`, mirrored by the
  PDF), tracking, spacing (`--space-0-5` to `--space-12`), stroke widths, radii, shadows (`--bevel`,
  `--bevel-primary`, `--bevel-pressed`, `--shadow-1`, `--shadow-pop`, `--ring`, `--rule-under`),
  sizes, motion (`--dur-1/2/3`, `--ease-out`, `--ease-in`) and the paper palette (`--paper-*`).
  `npm run lint` runs stylelint (`web/stylelint-config.mjs`), which refuses raw px in font,
  spacing, radius and shadow declarations, raw times in transitions and animations, and any hex or
  `rgb()` colour. The contract behind it is ADR-0019.
- **Names follow CONVENTIONS.md:** kebab-case files (`buoy-bay.tsx`, tests `*-test.tsx`), class
  prefix `sc-`, plain route folders (no `(group)` folders).
- Marketing-specific parts of COR (channels, CRM, attribution) are not carried over.

## API

The front end calls only [`web/src/lib/api/client.ts`](web/src/lib/api/client.ts). Writes are JSON,
same-origin, and carry the session's CSRF token in `X-CSRF-Token`; a cross-site HTML form can do
none of that. The routes are all in [`worker/api.js`](worker/api.js) and the modules it calls; the main
ones:

| Read (GET) | Write (POST) |
|---|---|
| `/api/session`, `/api/providers`, `/api/flash` | `/api/login`, `/api/login/code` (two-factor), `/api/guest/code`, `/api/guest`, `/api/logout` |
| `/api/account` | `/api/account/…` (name, password, sign-in methods, two-factor, sessions), `/api/account/sign-out-everywhere` |
| `/api/settings` | `/api/settings/buoys/:id` |
| `/api/fleet` (buoys + battery estimates + slot labels) | `/api/fleet/buoys`, `/api/fleet/buoys/:id/tx-count` |
| `/api/team` | `/api/team/invites`, `…/invites/:id/revoke`, `…/users/:id/role`, `…/users/:id/reset`, `…/users/:id/disable` and `/enable` |
| `/api/devices`, `/api/audit` | `/api/devices`, `/api/devices/:id/revoke`, `/api/devices/:id/wifi-setup` |
| `/api/readings?buoy=&from=&to=&limit=`, `/api/tokens` | `/api/tokens`, `/api/tokens/:id/revoke` |
| `/api/dashboards`, `/api/reports`, `/api/report-layouts`, `/api/alerts`, `/api/field-log`, `/api/storage` | writes under the same paths, except storage |
| `/api/assistant/…` | `/api/assistant/…` (Fred) |
| `/api/heat-stress` (every connected buoy, last 84 days) | `/api/settings/buoys/:id/mmm` (`{lookup: true, latitude, longitude}`, `{mmm_c, latitude?, longitude?}` or `{mmm_c: null}`) |
| `/api/invites/:token`, `/api/resets/:token` | `/api/invites/:token/accept`, `/api/resets` (forgot password, `{email}`), `/api/resets/:token` |

**REST API** (Phase B, [SCO-240](https://linear.app/scout1/issue/SCO-240)): `/api/v1/buoys`, `/api/v1/buoys/:id/readings`,
`/api/v1/settings`, `/api/v1/heat-stress` and `/api/v1/buoys/:id/heat-stress` (scope `read:telemetry`; ADR-0017) and `POST /api/v1/buoys/:id/tx-count` and `/settings` (scope `write:settings`, owner
must be a member or admin), with a personal token from the Developer page as `Authorization: Bearer sct_…`.
A token acts with its owner's role at the time of use, so disabling or demoting someone limits
their tokens at once. Described in [`worker/openapi.json`](worker/openapi.json), served publicly at
`/api/v1/openapi.json`. Migration `0005-api-tokens.sql`.

- `GET /api/v1/me` takes any valid token and answers with its owner, role, scopes and expiry.
- Readings come a page at a time: while `next_cursor` is not null, send it back as `cursor`. `format=csv`
  answers in the report's raw-row columns, with the cursor in the `X-Next-Cursor` header.
- A token can only be made with scopes its owner's role can use. `POST /api/tokens/:id/replace` issues a
  new secret with the same name, scopes and lifetime, and revokes the old one in the same batch.
- `GET /api/try/v1/…` answers as `/api/v1/…` does, for a signed-in session instead of a token. It only
  reads, and serves the Developer page's Run key.
- The API reference tab needs `x-group`, `x-scope` and an example on every operation in `openapi.json`;
  `test/api-v1-test.js` checks them.

**Firmware over WiFi** ([ADR-0016](../docs/decisions/0016-firmware-delivery-over-wifi.md),
[SCO-312](https://linear.app/scout1/issue/SCO-312)): `POST /api/v1/buoys/:id/firmware` takes a signed
`.scoutfw` bundle as `application/octet-stream` (scope `write:firmware`, owner must be an admin; image ≤ 224 KB);
`GET` the same path lists the buoy's jobs; `POST /api/v1/firmware/:job/cancel` withdraws one the buoy has
not accepted. The console checks the bundle's layout and image hash, never its signature. The buoy's
command station uses `GET /api/device/firmware`, `GET /api/device/firmware/:job` (the bytes) and
`POST /api/device/firmware/:job/status` (`{"state", "detail"}`). The S3 has no code that fetches a job
yet, so a job stays pending; load bundles over USB with `shore/scripts/push_firmware.py`. Migration
`0016-firmware-jobs.sql`.

**Device API** (bearer token from the Stations page): `POST /api/device/readings`
(`{"rows": [schema row, …]}`, ≤ 200 rows, ≤ 256 KB, repeats ignored) and `GET /api/device/settings`
(`{"buoys": [...], "commands": [buoy_id, …], "wifi_setup_requested_at"}`).

**Which station answers a buoy** ([SCO-316](https://linear.app/scout1/issue/SCO-316), [`worker/routing.js`](worker/routing.js)). A buoy keeps
the first frame it hears in its 1 s listen window, so exactly one station may answer it: the one an
admin **pinned** on the Stations page, else the **only** active station, else the station that
**pushed the most of its readings in the last 24 h** (ties: the one that heard it last, then the
oldest). With two or more active stations, a buoy that is neither pinned nor heard by any active
station in the last 24 h has none (Stations warns). Only that station is told the buoy's wanted settings
and firmware jobs, and `commands` lists every buoy it answers, so the S3 sends **nothing** (settings,
count, time or firmware) to any other buoy. Revoking a station clears its pins. Migrations
`0004-command-station.sql` (the pin) and `0018-receptions.sql`.

**Which stations heard each reading** ([SCO-290](https://linear.app/scout1/issue/SCO-290)): every push also records `(reading, station)` in
`receptions`, once per station, so a reading is still stored once in `readings` however many
stations push it. Stations → Info shows each station's last 24 h; the daily job drops receptions
older than 30 days.
The console never holds a buoy's command key, so it cannot forge a radio command; at worst it can
request a count in 1–3, which the buoy also range-checks.

**Change WiFi** ([SCO-310](https://linear.app/scout1/issue/SCO-310)): an admin picks **Change WiFi** in a
station's ⋯ menu (`POST /api/devices/:id/wifi-setup`, audited as `device.wifi_setup`). The settings reply then
carries `wifi_setup_requested_at` (unix seconds) for 15 minutes; the station, which polls every minute, opens
its `SCOUT-Setup` network for 10 minutes while staying on its current WiFi, and a phone near it picks the new
network there. Migration `0015-station-wifi-setup.sql`.

## Security notes

- Session cookie `__Host-scout_session`: 256 random bits, `Secure; HttpOnly; SameSite=Lax`, seven
  days. Only its SHA-256 is stored.
- **Pages get a per-request nonce.** The Worker adds it to every `<script>` and script preload of
  the static export and sends `script-src 'nonce-…' 'strict-dynamic' 'wasm-unsafe-eval'`, so an
  injected script does not run. `'wasm-unsafe-eval'` lets Reports' Download PDF compile react-pdf's
  WebAssembly layout engine; it allows WebAssembly only, and `eval()` stays blocked. `style-src` allows `'unsafe-inline'`, because React style props render as attributes,
  which a nonce cannot cover.
- An OAuth error reaches the sign-in page through a one-time HttpOnly cookie read by `/api/flash`,
  never the URL, since it can name an email address.
- Passwords: PBKDF2-HMAC-SHA256 with **100,000** iterations, 12–256 characters. Sign-in is limited
  to 5 failures per email and address, 20 per address and 50 per email in 15 minutes.
  **Accepted risk (ADR-0012):** this is below OWASP's 600,000, chosen for the Workers Free plan's
  10 ms CPU limit. **Measured live on 2026-10-26: a sign-in uses 22–96 ms of CPU (median 45 ms),**
  2–10× that limit; Cloudflare let every one finish, but that is not guaranteed. Every other
  request uses 0–2 ms. **Decided (David, 2026-10-26): keep it and watch.** A sign-in that fails
  with Cloudflare error 1102, or `outcome: exceededCpu` in `npx wrangler tail scout-console`,
  means the limit is now enforced; then move to Workers Paid with argon2id
  ([SCO-239](https://linear.app/scout1/issue/SCO-239)).
- Request bodies are refused before they are read when over the limit or sent without a length.

## Fred, the assistant

Fred ([ADR-0013](../docs/decisions/0013-console-assistant-fred.md), [SCO-299](https://linear.app/scout1/issue/SCO-299))
answers questions about the console, the project and the live fleet, and drafts changes that run
only when the person clicks **Confirm**. It runs in this Worker (`worker/assistant/`) on the free
tier of Google's Gemini API.

- **What it can read:** buoys (health, next transmit, settings state), one buoy in full, readings
  (at most 200 points with min/max/mean), shore stations and routes, your reports and dashboards,
  the audit log (names, never emails), file storage (admins), the repo docs (`search_docs`), and
  console links.
- **What it can draft** (a card with the effect, valid for 10 minutes): buoy settings, restore
  defaults, rename, a CSV report (members and admins); a buoy's command station and revoking a
  station token (admins). Confirm re-checks your role and runs the same handler the page would;
  the audit log shows `<email> via Fred`. Guests are never offered these.
- **What it never does:** reveal or create secrets, change roles, disable accounts, delete
  anything, or change anything without your click.
- **Nothing you type is stored.** The conversation lives in the open panel and goes when the tab
  closes. D1 keeps only pending cards (`assistant_actions`) and daily counts
  (`assistant_usage`), migration `0011-assistant.sql`. **Report this answer** copies one exchange
  for a Linear issue. Google may review what you type on the free tier; the Help page says so (the panel no longer
  carries a notice, removed 2026-11-06 at David's request).
- **Limits:** `ASSISTANT_DAILY_CAP` (40) and `ASSISTANT_DAILY_CAP_GUEST` (10) questions a day per
  person, from `wrangler.toml`. When Gemini is rate-limited it retries once, then a smaller
  Workers AI model answers with no drafting (the `[ai]` binding). Admins see today's use under
  Developer → System; check it before a demo.
- **Morning brief:** the daily cron (with the backup) still writes a brief from facts worked out
  in code, served at `GET /api/assistant/brief`, but the Dashboard no longer shows it. Migration
  `0012-assistant-brief.sql`.
- **Knowledge:** `scripts/build_assistant_knowledge.py` builds `worker/assistant/knowledge.json`
  (generated, not committed) from the Help page, the settings registry, `docs/hub/facts.md` and
  every tracked doc. `npm test`, `npm run dev` and the deploy workflow run it first.
- **Model:** `gemini-3.5-flash-lite` for everything. On the free tier the stronger
  `gemini-3.8-flash` allows only 20 requests a day per project, and one question takes 2–9 model
  calls. Model IDs live in one constant in `worker/assistant/model.js`; Google retires them often.
  Eval score 2026-11-05: 39/41, then 41/41 once two checks were corrected.

**Set up the key** (David's Google account, ADR-0013 decision 3). In Google AI Studio, create the
key in a project **with no billing enabled**, or Google refuses every model instead of serving the
free tier. Then, from `console/`:

```bash
npx wrangler secret put GEMINI_API_KEY
```

For local development put `GEMINI_API_KEY=…` in `console/.dev.vars` (gitignored). Never put it in
`wrangler.toml`, a commit or a chat.

**Before a prompt or model change**, run the eval set against the real model and record the score
in the PR:

```bash
cd console && node scripts/run-assistant-evals.mjs --out /tmp/fred-evals.json
```

## Deploy (one-time, needs the account owner)

**Done 2026-10-26.** Kept for rebuilding the console from nothing; day to day, merging deploys it.
Claude cannot do these steps. They need your Cloudflare and OAuth accounts.

```bash
cd console/web && npm ci && npm run build && cd ..   # the front end the Worker serves
npx wrangler login
npx wrangler d1 create scout-console          # paste the database_id into wrangler.toml
npx wrangler d1 migrations apply scout-console --remote
npx wrangler secret put GEMINI_API_KEY        # Fred (see "Fred, the assistant"); optional
openssl rand -base64 32 | npx wrangler secret put TWO_FACTOR_KEY   # two-factor sign-in; optional, set once, never change
npx wrangler deploy                           # prints the workers.dev URL → APP_URL in wrangler.toml
```

Then:

1. Set `APP_URL` and `BOOTSTRAP_ADMIN_EMAIL` in `wrangler.toml` and deploy again.
2. **GitHub:** Settings → Developer settings → OAuth Apps → New. Callback
   `<APP_URL>/auth/github/callback`. Put the client ID in `GITHUB_CLIENT_ID`, then run
   `npx wrangler secret put GITHUB_CLIENT_SECRET`.
3. **Google:** Cloud Console → Credentials → OAuth client (Web). Redirect URI
   `<APP_URL>/auth/google/callback`. Set `GOOGLE_CLIENT_ID`, then run
   `npx wrangler secret put GOOGLE_CLIENT_SECRET`.
4. Create the first admin. With a password: `node scripts/create-admin.mjs` asks for your email,
   name and password (typed hidden), hashes the password on your machine with the console's own
   PBKDF2 and sends only the hash to D1; it refuses once an admin exists. Or with GitHub/Google:
   set `BOOTSTRAP_ADMIN_EMAIL` and sign in with that verified email. Then invite the team from
   the Team page.
5. Create a shore-station token on Stations, and on the shore run:
   `SCOUT_CONSOLE_URL=<APP_URL> SCOUT_CONSOLE_TOKEN=scd_… python shore/scripts/sync_console.py`.

Providers without a client ID and secret are simply hidden from the sign-in page.

## Field log

Each buoy has a **Log** tab (`/fleet/?buoy=N&tab=log`) recording work done on it
([SCO-344](https://linear.app/scout1/issue/SCO-344)): what was done, when, a note and up to 6 photos.
Members and admins write; guests read. **Log a visit** is also in each buoy's ⋯ menu on Fleet.

- Entries are marked on that buoy's charts at the time the work happened, and the report builder has
  a **Field log** block. Adds, edits and deletes are in Activity.
- The browser redraws each photo as a JPEG under 1 MB, which also drops its location data
  (`web/src/lib/shrink-photo.ts`). There is no offline queue: saving needs a connection.
- `worker/field-log.js`, D1 migration `0024-field-log.sql`, photos in R2 under `field-photos/`.
- The bucket rule `field-photos-730d` deletes photos after 730 days. It was added on 2026-12-31 with:

```bash
npx wrangler r2 bucket lifecycle add scout-console-files field-photos-730d field-photos/ --expire-days 730
```

## SD card import

**Import SD card**, on a buoy's Log tab (members and admins), merges a retrieved card into its readings.
The radio delivers 1 to 3 readings a day; the card holds every one, plus columns the packet leaves out.

- Choose the `.CSV` files in the card's `DATA` folder. The browser reads them and shows what would change
  (new, filled in, unchanged, left out) before anything is stored.
- Same rules as `shore/scout_shore/sd_import.py`: a reading is matched by buoy, sequence and time; a blank
  cell never erases a value; nothing is deleted; importing twice changes nothing.
- Card readings carry `source: "card"`. They never count as delivered packets, and do not change when a buoy
  was last heard, its routing or its alerts. If the packet arrives later it becomes `radio`.
- Heat stress uses a day's card readings only when that day's readings reach three of its four quarters, so a
  card pulled at 02:00 does not turn one night into a day.
- The flat-line quality check needs a run of a full day, since six half-hourly readings of calm water can match.
- It fills the console only. The public dashboard still needs `import_sd_card.py`. Audio stays on the card.
- `worker/card-import.js`, `web/src/lib/card/`, D1 migration `0025-card-import.sql`.

## Firmware tab

`/fleet/?buoy=N&tab=firmware` shows the version in the newest reading and every update sent to that buoy.
Admins upload a signed `.scoutfw` bundle or cancel one the buoy has not accepted, as with the API below
([ADR-0016](../docs/decisions/0016-firmware-delivery-over-wifi.md)).

⚠️ **No shore station can fetch a bundle from the console yet**, so an upload waits. Use
`shore/scripts/push_firmware.py` over USB until the station side is built. The radio update itself has
never run on hardware.

## Email alerts

Team and personal alerts on **Settings → Notifications** ([ADR-0015](../docs/decisions/0015-console-email-alerts.md),
[SCO-301](https://linear.app/scout1/issue/SCO-301), `worker/alerts/`). **Team alerts** are set by admins and email every
member and admin; **your alerts** are opt-in and reach only you. A rule watches one thing: a reading **above or below** a value (in the metric's unit), a **firmware flag** appearing, or a buoy
**quiet for N hours**, a **shore station offline for N hours** (any station, checked by the hourly cron), or **heat stress at or above a CRW bleaching alert level** (Watch to Alert Level 5; ADR-0017); on one buoy or any; with an optional reminder interval. Presets: battery low (3.2 V) and housing
humidity (70 %RH) from the firmware defaults; water temperature and buoy silent with no number, since the repo has none; shore station offline (2 h, when Stations stops calling it Live); Bleaching Alert Level 1 or worse (DHW ≥ 4, CRW's risk of reef-wide bleaching).

- **When:** threshold and flag rules after each shore push is stored (`ctx.waitUntil`; never changes the push reply),
  against each buoy's newest trusted row. Bleaching rules at the same time, against the CRW level of each pushed buoy's
  newest daily mean, recomputed from its stored readings; only a buoy with an MMM, and only a day at most one day old;
  a firing bleaching rule re-arms once the level is two below its trigger (a Watch rule at No Stress); a failure here
  never holds back the threshold and flag checks. Silence rules on the **hourly cron** (`0 * * * *`), which does nothing else;
  the daily 10:30 UTC trigger keeps the backup and the brief. Disconnected buoys never alert.
- **How often:** on entering breach, then not again until the value clears the line by the metric's margin (50 mV for
  battery), unless the rule has a reminder. One email per person per push or cron run, listing every alert.
- **Pause and quiet hours:** a person can pause their alert emails (1 hour to 1 week) or set daily quiet hours in
  their own time zone. An alert that fires then is **held** and shown as held on the tab; the hourly check emails it
  afterwards if the buoy is still in that state.
- **Weekly summary:** off by default. Mondays at 10:30 UTC, each connected buoy's readings, last contact, battery and
  the person's alerts for the week. It counts toward the alert caps below.
- **To whom:** your own rule, only your account email. A team rule has no owner (`user_id` NULL): every member and
  admin gets it unless they turned **Email me team alerts** off (on by default). Everyone sees the team's rules; only
  admins change them, and one outlives whoever set it. Guests get and set none (server-checked).
- **Per person:** where a team rule stands is kept for each person, so a pause, quiet hours, a cap or a reminder
  affects only them. Someone who turns team alerts back on is told about what is still in breach.
- **Caps:** `ALERT_DAILY_CAP_PERSON` (10) and `ALERT_DAILY_CAP_TOTAL` (30) a day, beside the invite caps (50), so the
  console stays at 80 of Resend's 100. A capped alert is recorded and shown on the tab, not sent.
- **Turning off:** each alert in an email has a single-use link (hashed, 30 days) to a page that turns that one rule off; for a team rule it stops team alerts for that person only;
  `List-Unsubscribe` / `List-Unsubscribe-Post` let a mail client do it in one click.
- **Data:** D1 migration `0014-email-alerts.sql` (`alert_prefs`, `alert_rules`, `alert_state`, `alert_history`,
  `alert_off_links`); `0017-heat-stress.sql` rebuilds `alert_rules` to allow the `bleaching` kind, keeping state and
  off links; `0022-account-settings.sql` adds the pause, quiet hours, summary and held state; `0026-team-and-station-alerts.sql` adds the `station` kind and team rules. History is kept 90 days.
- **Local check:** `wrangler dev --test-scheduled` and `curl "http://localhost:<port>/cdn-cgi/handler/scheduled?cron=0+*+*+*+*"`
  runs the hourly check. With `RESEND_API_KEY` in `.dev.vars` sends are real: give the local account the email
  `delivered@resend.dev`.

## Your account

What a person can change about their own account ([SCO-341](https://linear.app/scout1/issue/SCO-341), [SCO-342](https://linear.app/scout1/issue/SCO-342), `worker/account.js`):

- **Recent proof.** Changing the password, or connecting or disconnecting GitHub or Google, needs a sign-in or the
  current password within the last 10 minutes, checked in the Worker. Someone with no password signs out and in again.
- **Never the last way in.** The database write itself refuses to remove the only remaining sign-in method.
- **A new password signs out every other device** and cancels open reset links. API tokens keep working; revoke them
  under Developer.
- **Security emails.** The owner is emailed when a password or sign-in method changes. They cannot be turned off, share
  the 50-a-day cap for invites and reset links, and stop at 5 per person a day.
- **Devices** show the browser and system name, sign-in time and last use (good to an hour). No IP address is stored.
- Guests who signed themselves in cannot change a name, password or sign-in method.
- **Data:** D1 migration `0022-account-settings.sql`. Sessions older than it show as "Unknown device".

### Two-factor sign-in

Optional, per person ([SCO-343](https://linear.app/scout1/issue/SCO-343),
[ADR-0012](../docs/decisions/0012-authenticated-console.md)): `worker/two-factor.js` (signing in),
`worker/two-factor-settings.js` (on, off, recovery codes), `worker/totp.js` (codes and encryption).

- **Turn it on** in Settings → Account → Sign-in methods. Scan the QR code with an authenticator app, type its
  code, and save the 10 recovery codes. Self-signed-up guests cannot use it.
- **The code is asked for however you sign in**: password, GitHub, Google or a reset link. The step lasts 10 minutes.
  API tokens are not affected.
- **Limits.** Five wrong app codes in 15 minutes stop app codes for that account and email the owner. Recovery codes
  still work.
- **Someone lost their phone and their codes.** Speak to them first, in person or on a call. Then Team → ⋯ → Turn off
  two-factor. They are signed out, emailed, and can sign in without a code.
- **The only admin is locked out.** The Cloudflare account owner runs this from `console/`, with the admin's email:

  ```bash
  npx wrangler d1 execute scout-console --remote --command "DELETE FROM two_factor WHERE user_id = (SELECT id FROM users WHERE email = 'name@example.com')"
  ```

- **Setup (one time, needs the account owner).** The feature stays hidden until this secret exists:

  ```bash
  openssl rand -base64 32 | npx wrangler secret put TWO_FACTOR_KEY
  ```

  Keep a copy in the team's password manager if you want app codes to survive moving to a new Worker. If the key is
  lost or changed, app codes stop working; people sign in with a recovery code, or an admin turns two-factor off, and
  they set it up again. A restored backup needs the same key. Locally, put `TWO_FACTOR_KEY=…` in `console/.dev.vars`.
- **Data:** D1 migration `0023-two-factor.sql`. Secrets are encrypted and recovery codes hashed.

## Email: invites and reset links (one-time, needs the account owner)

The console emails invite and password-reset links from `console@scoutscu.com` through
**Resend's free plan** ([ADR-0014](../docs/decisions/0014-console-email-delivery.md),
`worker/mail.js`): 3,000 emails a month, 100 a day. Without the `RESEND_API_KEY` secret every
invite says "email isn't set up" and the admin copies the link, as before. The console's own caps
are 20 emails a day per admin and 50 a day overall (`EMAIL_DAILY_CAP_ADMIN`,
`EMAIL_DAILY_CAP_TOTAL`). Guest sign-in codes take up to 20 more (`GUEST_CODE_DAILY_CAP`), so with
alerts' 30 the console stays at Resend's 100 a day.

Claude cannot do steps 1–2; they need the Resend account and the Cloudflare dashboard.

1. **Resend:** create the account, add `scoutscu.com` under **Domains**, and create an API key
   with **Sending access** only, limited to that domain.
2. **DNS:** add the records Resend lists to the `scoutscu.com` zone in Cloudflare (**DNS** →
   **Records**), with the proxy **off**: a DKIM TXT at `resend._domainkey`, and an MX and an SPF
   TXT at `send` (Resend's bounce subdomain, so the apex's mail records are untouched). Add a
   DMARC TXT at `_dmarc` if the zone has none, e.g. `v=DMARC1; p=none;`. Then press **Verify**
   in Resend and wait for **Verified**. Check from a terminal:
   `dig +short TXT resend._domainkey.scoutscu.com`.
3. **Secret:** `npx wrangler secret put RESEND_API_KEY` and paste the key. This saves a new
   version of the live Worker with the secret; nothing else changes.
4. **Test:** invite an address you control from Team. The dialog should say "We emailed an invite to …",
   the message should arrive from `console@scoutscu.com` and pass SPF and DKIM (Gmail: **Show
   original**), and Activity should show `invite.email` with the address masked.
   If it says "Couldn't email", `npx wrangler tail` shows the code, e.g.
   `resend_403_validation_error` when the domain is not verified yet.

To turn email off, `npx wrangler secret delete RESEND_API_KEY`. If the key leaks, revoke it in
Resend and put a new one.

**Forgot your password?** (2026-12-11, `worker/password-reset.js`): the sign-in page links to
`/reset/`, where a person types their email and gets the same reset link an admin would issue
(single-use, 24 hours, a newer link voids the older one). The reply is the same whether or not the
email has an account, so the form cannot list the team; only refusals that say nothing about the
account are shown (email not set up, more than 5 requests in 15 minutes from one network or 3 for
one address, or the day's 50 invite and reset emails used up). Removed accounts and self-signed-up
guests get no link. Each request is audited: `user.reset_request` for a real account, `reset.request`
with the address masked when there is none. The admin's **Reset link** on Team still works and
is the fallback when email is off.

**Local development:** put `RESEND_API_KEY=…` in `console/.dev.vars` (git-ignored) and
`wrangler dev` **sends real email**; invite Resend's test inbox `delivered@resend.dev` instead
of a person. Without the key, nothing is sent.

**Cloudflare Email Sending instead** (the commented `[[send_email]]` block in `wrangler.toml`)
needs Workers Paid ($5 a month, 3,000 emails included, then $0.35 per 1,000) and the domain
onboarded under **Compute** → **Email Service** → **Email Sending**. When `RESEND_API_KEY` is
set, Resend is used even if the binding is on.

## Automatic deploy (on merge to main)

[`console-deploy.yml`](../.github/workflows/console-deploy.yml) deploys the console whenever a
merge to `main` touches `console/`, or when run by hand (**Actions → Console deploy → Run
workflow**). It runs the tests and builds the front end.
Next it exports the live D1 database to R2 (`backups/pre-deploy-<time>-<commit>.sql.gz`, deleted
after 35 days), applies pending migrations, deploys the Worker and checks `/healthz`. The export
goes to R2, never to a GitHub artifact, because the repo is public.

**No approval step is active.** The 2026-11-04 decision was for a required reviewer to approve each
deploy, but on 2026-12-31 the `production` environment had only its branch rule, so a merge deploys
straight away. To add the gate, tick **Required reviewers** as in step 2.

**One-time setup** (done; kept for redoing it). Claude cannot do it: it needs the Cloudflare account
and repo admin (`David-Chousal`).

1. **Cloudflare API token.** Dashboard → **My Profile → API Tokens → Create Token** → the
   **Edit Cloudflare Workers** template, then **add** *Account · D1 · Edit*. Limit *Account
   Resources* to the S.C.O.U.T. account and *Zone Resources* to `scoutscu.com`. The template's
   *Workers Routes* and *Account Settings: Read* are needed too, because `wrangler deploy` checks
   the `console.scoutscu.com` custom domain and the account. The account ID is in the dashboard
   URL (`dash.cloudflare.com/<account id>/…`) and on the Workers overview page.
2. **GitHub environment.** Repo **Settings → Environments → New environment** → `production`.
   Tick **Required reviewers** and add at least one teammate. Under **Deployment branches**, pick
   *Selected branches* → `main`. Add the secrets `CLOUDFLARE_API_TOKEN` and
   `CLOUDFLARE_ACCOUNT_ID` here, as environment secrets, not repo secrets.

Without the secrets the job stops at its first check and deploys nothing.

A manual `npx wrangler deploy` still works for a deploy from a branch. Export the database first,
as the workflow does.

## Storage guardrails (R2) and backups

Backups and reports live in the R2 bucket **`scout-console-files`** (binding `FILES`, created
2026-10-30, location hint WNAM). R2 has a free tier (10 GB stored, 1 million writes and 10 million
reads a month, free egress and deletes) but **Cloudflare offers no hard spending cap**, so the
console caps itself. Layer by layer:

| Guardrail | Where | What it stops |
|---|---|---|
| Storage class **Standard**, never Infrequent Access | bucket default | IA has no free tier, retrieval fees and a 30-day minimum charge |
| Lifecycle rules: `backups/` deleted after 35 days, `reports/` after 2, `report-images/` after 365, `field-photos/` after 730, unfinished uploads after 1; no catch-all (see below) | bucket (`wrangler r2 bucket lifecycle list scout-console-files`) | Files piling up, even if the Worker stops running |
| Every R2 call goes through `worker/storage.js` and is counted in D1 first | Worker | A bug or a loop calling R2 without limit |
| Monthly ceilings: **100,000 writes** (10% of free), **1,000,000 reads** (10%) | `BUDGET` in `worker/storage.js` | Operation charges; past the ceiling the call is refused and R2 is never reached |
| **2 GB stored** (20% of free), summed from the console's own ledger, not a billable list call | same | Storage charges |
| **25 MB** per object (report images **1 MB**, PNG or JPEG by their own bytes, 50 per person; field photos **1 MB**, 6 per entry); writes only under `backups/`, `reports/`, `report-images/` or `field-photos/` | same, `worker/report-images.js` and `worker/field-log.js` | One huge file; files no lifecycle rule would delete |
| Admin-only **System** tab (Developer) | front end | Use you can't see |

**Report images:** the Image block keeps uploads under `report-images/`. When two lifecycle rules
match an object, R2 applies the earlier expiry, so the bucket no longer has a prefix-less catch-all
(`anything-60d` was removed on 2026-11-18): every write goes under `backups/`, `reports/`,
`report-images/` or `field-photos/`, each with its own rule. The rules (`wrangler r2 bucket lifecycle list
scout-console-files`): `backups-35d`, `reports-2d`, `report-images-365`, `field-photos-730d`,
`abort-uploads-1d` and Cloudflare's default 7-day multipart abort. A new prefix needs its own rule before the Worker
writes to it.

At one backup a night the console uses about 30 writes a month. One thing only a person can add:
a Cloudflare **billing notification** (dashboard → Notifications → Add → *Usage Based Billing*),
which emails you if any usage is ever billed.

**Nightly backup** (Phase E, [SCO-241](https://linear.app/scout1/issue/SCO-241)): a cron trigger at 10:30 UTC (`wrangler.toml`; the second, hourly trigger only checks [email alerts](#email-alerts))
writes `backups/YYYY-MM-DD.sql.gz`, a gzipped dump of every table as SQL `INSERT`s (sessions,
failed sign-ins and the storage ledger left out). To restore into an empty database:

```bash
npx wrangler r2 object get scout-console-files/backups/2026-10-31.sql.gz --remote --file backup.sql.gz
gunzip backup.sql.gz
npx wrangler d1 migrations apply scout-console --remote     # the schema first
npx wrangler d1 execute scout-console --remote --file backup.sql
```

Everyone has to sign in again afterwards. Migration `0006-storage-budget.sql` adds the ledger.
The custom domain (the rest of Phase E) is `console.scoutscu.com`; see below.

## Custom domain: scoutscu.com (one-time, needs the account owners)

The public site lives at `scoutscu.com` (still built and hosted by GitHub Pages) and the console at
`console.scoutscu.com` (this Worker). The site's navbar links to the console.

**Done 2026-10-30.** The steps are kept for moving to another domain. They need the Cloudflare
account and the GitHub repo admin, so Claude cannot do them. Keep the order, because the site links
to the console as soon as it is deployed.

1. **Buy the domain.** Cloudflare dashboard → **Domain Registration → Register Domains** →
   `scoutscu.com`, in the same account that runs the console. Cloudflare then hosts its DNS.
2. **Move the console.** From `console/`, on `main`: `npx wrangler deploy`. The `routes` entry
   creates the `console.scoutscu.com` DNS record and certificate (a few minutes). Check
   <https://console.scoutscu.com/healthz> says `ok`, then that
   <https://scout-console.scout1.workers.dev/fleet/> forwards to it.
3. **Point the site at GitHub Pages.** In Cloudflare DNS for `scoutscu.com`, add four `A`
   records for `@` (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a
   `CNAME` for `www` to `david-chousal.github.io`, all **DNS only** (grey cloud), so GitHub can
   issue its own certificate.
4. **Tell GitHub.** Signed in as `David-Chousal` (repo admin): repo **Settings → Pages → Custom
   domain** → `scoutscu.com` → Save; once the check passes, tick **Enforce HTTPS**. The old
   `david-chousal.github.io/S.C.O.U.T./` address then forwards to the new domain.
5. **Redeploy the chat Worker** so it accepts the new site origin: from `chatbot/`,
   `npx wrangler deploy`.
6. **Re-point what holds the old console URL:** each shore station's `shore_secrets.h`
   (`SHORE_CONSOLE_URL`, then re-flash) and any `SCOUT_CONSOLE_URL` used with `sync_console.py`.
   Until then they keep working: the old address still takes device pushes.
7. **Point the OAuth apps** at `https://console.scoutscu.com/auth/<github|google>/callback`.

Sign-in sessions are per address, so everyone signs in once more on the new domain.

## Develop and test

Local data is keyed by `database_id`, so `wrangler dev` uses its own local D1, separate from the
live one. Apply the schema to it once (`npx wrangler d1 migrations apply scout-console --local`)
and create a local admin with `node scripts/create-admin.mjs --local`.

```bash
cd console
npm test                                      # the Worker: node --test, no install (Node ≥ 22.13)
cd web && npm ci
npm run lint && npm test && npm run build     # the front end: ESLint, Vitest, static export
cd .. && npx wrangler d1 migrations apply scout-console --local
npx wrangler dev --local-upstream localhost:8787 --var APP_URL:http://localhost:8787   # serves web/out through the Worker
```

`--local-upstream` matters since the custom domain: without it `wrangler dev` hands the Worker
the route's host (`console.scoutscu.com`), which differs from `APP_URL`, so every page redirects
to localhost and back. A browser caches that 301, so after hitting it use a different port.

The Worker tests run the real migration against Node's built-in SQLite
([`test/d1-shim.js`](test/d1-shim.js)). The battery-life figures come from
[`worker/battery-life.json`](worker/battery-life.json), which
`python3 scripts/export_battery_life.py` regenerates from the analytics model; a test fails if the
JSON drifts. After changing a Tideline colour, run `python3 scripts/export_console_tokens.py`, then
`cd web && npm run tokens`.
