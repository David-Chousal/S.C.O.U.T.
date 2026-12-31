# S.C.O.U.T. Console

The team's signed-in console: a [Cloudflare Worker](https://developers.cloudflare.com/workers/)
with a [D1](https://developers.cloudflare.com/d1/) database, and a front end built on the **COR
design system in Tideline colour**. Decided in
[ADR-0012](../docs/decisions/0012-authenticated-console.md). Phase A came with
[SCO-198](https://linear.app/scout1/issue/SCO-198), the COR front end with
[SCO-238](https://linear.app/scout1/issue/SCO-238).

**Live at <https://console.scoutscu.com>** (custom domain since 2026-10-30; the old <https://scout-console.scout1.workers.dev> address sends browsers there and still takes shore-station pushes) since 2026-10-26; last deployed on 2026-11-04 from branch `console/account-help-devtabs` (PR #286, before merge; Worker version 2dc12949), with D1 migration 0009 applied (database exported first); every earlier migration was already applied. From 2026-11-04, a merge to `main` that touches `console/` deploys it automatically after a reviewer approves ([Automatic deploy](#automatic-deploy-on-merge-to-main)); this takes effect once the one-time setup there is done.
The public dashboard stays a static GitHub Pages site. It never calls this Worker and holds no
secret.

```
browser (team) ──sign in──►  Worker ─┬─ /api/*         JSON API          (worker/api.js)
                                     ├─ /auth/*        GitHub, Google    (worker/oauth.js)
                                     ├─ /api/device/*  shore station     (worker/device.js) ◄── sync_console.py
                                     └─ everything else: web/out, the static front end,
                                        each page given a fresh script nonce + CSP (worker/assets.js)
                                     D1: users, sessions, invites, buoys, buoy_settings, devices, readings, audit
```

## Layout

| Folder | What |
|---|---|
| `worker/` | The Worker: JSON API, OAuth, device API, static assets. Plain ES modules, no build |
| `worker/assistant/` | Fred, the assistant ([ADR-0013](../docs/decisions/0013-console-assistant-fred.md)): model interface, tools, confirm, brief |
| `migrations/` | D1 schema |
| `test/` | Worker tests on Node's built-in SQLite (`npm test`) |
| `web/` | The front end: Next.js 16 / React 19, **static export** to `web/out`, served by the Worker |
| `web/design/tokens.json` | COR's token structure valued from Tideline, written by `scripts/export_console_tokens.py` |

## Pages

| Page | Who can change it | What it is |
|---|---|---|
| Dashboard | members and admins arrange; guests view | A **time range** above the views (24 h, 7 d, 30 d, 90 d, 1 y or **All** history; remembered per browser, 7 d by default) sets what every bay shows; All pages back through the readings API 1,000 rows at a time (up to 50,000 a buoy, and says so if cut), and each buoy then counts expected packets from its own first reading. Heat stress keeps CRW's fixed 12 weeks. The built-in **Overview** shows every metric the console holds, overview first and detail after: **Fleet status** (six headline numbers: buoys live (judged against each buoy's own transmit slots, as on Fleet), packets delivered against the transmit count over the range, lowest battery, worst heat stress, active issues, restarts; then one row per buoy: when it was last heard, packets, heat-stress alert and DHW, its transmit count with a note only when a command or settings change is pending or rejected, and every flag and SOH bit in the range, solid while the newest packet carries it; firmware, uptime and restarts sit under the buoy's name); **Every metric** (one tile per measured column, grouped as water, soundscape, power and housing: each buoy's newest value, its change from a day earlier, a sparkline over the range on a shared time and value scale with the range's IQR as a band and quality-flagged points marked, the median and IQR, and a trend verdict; a QC chip per tile; counts drawn as bars; tiles sit on even columns with every tile in a row the same height, and tiles are snug to their content by default (also after the time range changes), and each tile's bottom-right corner widens it by whole columns and adds up to 240 px of height, which goes into its charts (or Housing seal's row spacing), so snug is the floor and nothing is hidden (saved per browser; double-click to reset); a grip on each tile's top edge moves it within its own section by drag or the arrow keys, never into another section (order saved per browser); a **Housing seal** tile in Power and housing reads each buoy's humidity alarm flags (the %RH value stays on the SD card) as Sealed, Humidity high or Sensor failed, since when, and how many readings in range ran high; columns with nothing in 7 days are named, and the whole set opens as a table). Every value is quality-checked after IOOS QARTOD (gross range against the sensor → Fail and against the site → Suspect, spike, rate of change, flat line, and heavily clipped recordings for the acoustic columns; limits per metric in `web/src/lib/dashboard/metric-profiles.ts`, first-pass values to tune on real data). Trends are a Theil–Sen slope with a Mann–Kendall test run within each transmit hour (Seasonal Kendall) over two weeks or less, and over longer spans on daily medians after each transmit hour's typical offset is removed, so a steady daily cycle, or a change in which transmit hours arrive, does not show as a trend (a change in the cycle itself still can); failed values are left out of the statistics. Choosing a metric's name opens its **analysis**: every buoy on one common scale with QC marks, Sen trend lines and reference levels (battery thresholds, humidity alert), the daily cycle by hour of day, a robust statistics table (completeness, median, IQR, range, trend and p-value, days to the 3.1 V critical level for a falling battery) and which QC tests flagged what; then the water-temperature trend for every buoy over the range, **heat stress** and the first buoy's latest readings. Plus the team's **shared views** and **your own**. **Customize** (key E) is COR's layout editor. It opens on a **layout view**: each bay is one card (grip, name and remove, with a handle on its right edge: drag it and the width snaps to what the bay allows, or focus it and use the arrow keys; in **Content** a handle on its bottom edge gives the bay a minimum height in 20 px steps, saved with the view: it adds up to 480 px of room below the content and never hides any, and a double-click lets it fit its content again. Heat stress is full width only and Fleet half or full, the narrowest widths their tables fit) over a compact sketch of its kind, sized in proportion to the real bay, so the whole board fits on one screen; **Content** switches the cards to the real bays. Hold and drag a card (or a bay from the **Add a bay** library) and a ghost follows the pointer while a placeholder opens where it will land; release to drop, Escape or releasing off the board to cancel. **+** adds a bay at the top. From the keyboard, Space on a card's grip picks it up and the arrow keys move it. Remove bays, reset to the default, save (⌘S). Saving the Overview makes your own copy. Trend lines use one colour per buoy in a fixed order checked with the dataviz validator for colour-blind separation, with a legend, end labels, a hover crosshair and a table view; silence over 26 hours shows as a gap. Migration `0008-dashboards.sql`. **Heat stress** ([ADR-0017](../docs/decisions/0017-console-heat-stress.md), [SCO-314](https://linear.app/scout1/issue/SCO-314)): NOAA Coral Reef Watch's method on each buoy's own temperature (a port of `analytics/telemetry/bleaching.py`): every buoy's current alert level (CRW's colours, named on each chip, with a legend), DHW (°C-weeks), daily mean and MMM; then for one buoy the daily-mean temperature over 12 weeks with its MMM and MMM + 1 °C lines (the `annotation` token) and DHW over 12 weeks with CRW's Alert Level floors, under the same chart rules. A day's mean needs half of that day's transmits (2 of 3 by default, by the count its readings report). A buoy with no MMM says so and links to Settings → Buoys |
| Reports | members make CSVs; everyone previews and prints | A report builder (SCO-317, being built in steps; [plan](../docs/engineering/console-report-builder-plan.md)). The toolbar holds the report-wide variables: buoys, a 24 h / 7 d / 30 d or custom range, UTC or local time, and page size. The centre is a live preview of real pages (Letter or A4, portrait or landscape, fit-width or 100 % zoom, page numbers) that redraws on every change; blocks keep whole and tables split by rows with their header repeated. It is made of blocks, added from the left panel's **Blocks** tab (drag one onto the page, or press +): Title, Text (heading, paragraph or callout, with merge fields such as `{buoys}` and `{period}`), Key figures, Time series (MMM line on water temperature), Summary table, Readings table (every reading or one an hour or a day, capped per buoy), Heat stress (MMM, hot spot, DHW and alert level, with a DHW chart), Buoy health, Alerts in range (the alerts emailed to you), Page break and Divider. Title and Text are typed in place on the page. Click a block to change it in the right panel, the inspector: **Data** shows the buoys and range it takes from the report, with **Override** to give it its own (tagged on the page), and **Display** holds its options. Blocks are reordered by dragging their grip (the dashboard's drag), by dragging rows in the **Outline** tab (which also lists every block and jumps to it), or with Alt+↑/↓. The selected block's toolbar moves it up or down, duplicates it, hides it from the PDF or deletes it; guests change only the toolbar's variables; undo and redo (⌘Z, ⇧⌘Z) cover every change, and the report title is edited in the toolbar. **CSV** stores the file in R2 (`reports/`, deleted after 2 days) and hands back a link that works for an hour, no session needed; 20 a day per person, at most 50,000 readings each; cells that a spreadsheet would run as formulas are neutralised. **Download PDF** saves those same pages as a file in one click, built in the browser with `@react-pdf/renderer` (loaded only when the button is pressed, about 440 KB gzipped) and DM Sans and JetBrains Mono embedded (static weights in `web/public/fonts/report/`, cut by `web/scripts/build-report-fonts.py`); a notification says when it is saved or why not. **Print** prints the same pages through the browser (paper, or the browser's Save as PDF), leaving out hidden blocks and every edit outline; nothing is stored. The left panel's **Templates** tab opens saved reports and starts from a template: five built-ins (Weekly field summary, Reef heat stress brief, Data appendix, One-page status, Blank) plus the team's and your own; using one keeps the report's buoys and dates and asks first if there are unsaved changes. **Save** and **Save as…** store a report or a template in D1 (`report_layouts`, migration `0019-report-layouts.sql`): shared with the whole team unless unticked, members edit and delete team ones, only the author changes who sees it, and an admin can make one team template the default for new reports. The page's link carries the report and its buoys, range and time zone (`?report=…&buoys=1,2&range=7d&zone=utc`), and unsaved work is kept as a draft in this browser. An **Image** block holds a logo or photo: members upload a PNG or JPEG of up to 1 MB to R2 (`report-images/`, migration `0020-report-images.sql`), set its width, description and caption, and it appears on the page, in Print and in Download PDF; anyone signed in can view it. Guests open, preview, print and download, and may change the variables, but cannot save. Recent CSVs, in the left panel, can get a fresh link while their file is kept |
| Readings | (read only) | Each buoy's newest values (water temperature, turbidity, battery, housing humidity) and its last 50 readings, newest first, as the shore stations pushed them |
| Fleet | admin (add, disconnect, delete); everyone (read) | One table, a row per buoy, refreshed every 30 s: how often it sends, when it was last heard, its **next transmission**, its **status** (Live, Late, Silent, Not heard or Disconnected), and a **⋯ menu**: **Buoy info** (Readings, opened on that buoy), **Settings**, and for admins **Disconnect**. Disconnect asks first, then says how to reconnect (Add buoy with the same ID); a disconnected buoy's packets are accepted but not stored, no station is sent its settings, and its row shows a **trash key** that deletes it with its settings, readings and field log after a confirmation (D1 migration `0013-buoy-disconnect.sql`). Members also get **Log a visit** there (see [Field log](#field-log)). **Add buoy** (admins) opens a dialog that ends in a success or error card, and reconnects a disconnected buoy. On phones: buoy, status and ⋯ |
| Stations | admin (revoke, delete, assign); everyone (read) | One table of shore stations, refreshed every 30 s: name, last seen, status, and a **⋯ menu**: **Info** (a card: token status, made, last check-in, the buoys it **answers** and why, the buoys it **heard** in the last 24 h with packet counts, how it connects), **Assign buoys** (with two or more active stations: pins buoys to this station; an unpinned buoy goes to the station that hears it most) and for admins **Revoke**, which asks first and then says how to bring the station back (a new token in `shore_secrets.h`). A revoked station shows a trash key that deletes it after a confirmation. With two or more active stations, a warning names any connected buoy no station answers (none pinned, none heard in 24 h). **New token** opens a dialog that shows the token once, then watches for the first check-in. On phones: station, status and ⋯ |
| Team | admin | People with a real account (not self-signed-up guests): person, role (the console's dropdown) and a **⋯ menu** with **Reset link**, **Turn off two-factor** (only for someone who has it on; see [Two-factor sign-in](#two-factor-sign-in)) and **Remove**. Remove disables the account after a confirmation (signed out everywhere, cannot sign in; there is no account deletion, since the audit log and station tokens refer to people) and the person leaves the list; the audit log records the removal ("Removed from team"). There is no Restore: to bring someone back, invite their email again. Accepting re-enables the same account with the invite's role and drops its old password and sign-in links, keeping only the credential used to accept and two-factor sign-in if it was on. You cannot remove yourself. **Invite** (single-use link, 7 days) shows just Guest, Member and Admin, each explained on hover **Invite and reset links are emailed** from `console@scoutscu.com` when email is set up ([below](#email-invites-and-reset-links-one-time-needs-the-account-owner), ADR-0014); the invite card and reset banner say "Email sent to …" or "Couldn't email …; copy the link instead", and the link is always shown once to copy |
| Developer | member, admin (guests view); admins (Storage) | Three tabs. **API tokens:** a **New token** key in the header opens a card (name; 7, 30, 90 or 365 days, or never (migration `0009-tokens-never-expire.sql`); scopes `read:telemetry`, `write:settings`, `write:firmware`); the token is shown once on the page, stored hashed, revocable; and how to call `/api/v1`. **Audit log** (read only, `?tab=audit`): every change, who, what, before → after. The old `/audit/` address forwards here. **Storage** (admins only, `?tab=storage`): R2 writes, reads and stored bytes against the console's ceilings and the free tier, the newest nightly backup, and Fred's use today |
| Settings | member (buoys); yourself (page) | **Buoys:** an overview table of every buoy (settings state, what differs from the defaults, last heard); picking one (kept as `?buoy=N`) opens its editor: its name and its **eight remote settings**; changing the transmit count first asks for confirmation, showing battery life before and after (estimate) (transmit count, slot phase, reading interval, hydrophone clip, power thresholds, conserve spacing, humidity alert; registry in `firmware/lib/scout_settings`, D1 migration `0010-remote-settings.sql`) with Pending/Confirmed from the digest in v5 packets and hold-to-restore-defaults; each setting's description appears on hover after a short delay. Below it, **Heat stress**: the buoy's position and its site **MMM** (°C). **Look up from NOAA** asks NOAA CRW's 5 km product for the cell at that position and stores MMM = CRW SST − CRW HotSpot; **Save MMM by hand** overrides it (e.g. from a CRW virtual station); **Clear MMM** removes it. Audited as `buoy.mmm`; guests see it read-only (D1 migration `0017-heat-stress.sql`). **Account** (`?tab=account`): edit your name; set or change your password; connect or disconnect GitHub and Google (never the last way in); see each device you're signed in on and sign out one, the others or all; download your data as JSON. [How it is protected](#your-account). **Notifications** (`?tab=notifications`, members and admins; guests see what alerts do): your own [email alerts](#email-alerts), added and edited in a dialog, with the buoys each is firing on; pause them, set quiet hours, and turn on a Monday summary. **This browser** (`?tab=browser`): theme (light by default), comfortable or compact table rows, reduced motion, UTC or local times, automatic refresh of Fleet and Stations, the start page, keyboard shortcuts, and **Reset to defaults** (also the menu width and dashboard layout), kept in this browser's storage |
| Account menu | yourself | The account in the top bar opens a menu: your name, email and role, **Appearance** (light, dark, match system) and **Times** (UTC or your time zone), the same two settings as Settings → This browser, a link to Settings → Account, and **Sign out**. The old `/account/` address forwards to Settings → Account |
| Ask Fred (top bar, every page) | members and admins confirm changes; guests ask only | The assistant ([below](#fred-the-assistant)): a panel docked on the right that squeezes the page as it opens (it floats over the page under 1024 px and is a full-screen sheet that fills a phone's screen), opened with **A** when shortcuts are on. Drag its left edge, or focus the edge and use the arrow keys, to resize it (320–720 px, never leaving the page under 420 px) |
| Menu (left, every page) | yourself | Drag its right edge to narrow it, down to an icon rail; the panel icon at its foot collapses and expands it in one click. Both widths are remembered in this browser. Page layouts follow the room the page actually has (CSS container queries), not the window width |
| Help | (read only) | Task-first guide: a picker of four tasks, then how data gets from the buoy to the console (diagram), connecting a shore station (S3 over WiFi, or the USB computer fallback), adding a buoy, changing its settings, troubleshooting by symptom, roles, keyboard shortcuts, and the API |
| Sign in, invite, reset | — | The form on the left under the wordmark; on the right a muted, looping ocean video (`web/public/login/`, cut by `web/scripts/build-login-video.py`) with the brand copy over it, no controls: 810 × 1440 H.264 (hardware-decoded everywhere), loaded from script only when the panel shows and motion is allowed, played once it can play through, and faded in over its own first frame (the still, which stays under reduced motion); the form always centred both ways on its side (the wordmark floats above it); always light, whatever theme the reader saved (the theme boot script skips these pages, and they pin light while open, handing the saved theme back on leaving; the phone's browser bar stays white); on phones no panel and nothing of it fetched; Google and GitHub keys side by side with their marks (Google first) above a ruled "or continue with email", shown only for providers that are set up; GitHub, Google or password, or **Sign in as guest** (name and email, view only; it turns the whole card into the guest form in place, and Back or Escape turns it back); the invite and reset token is read from `?token=` |
| Privacy | — | `/privacy/`, linked under the sign-in card beside Terms: what the console keeps, for how long, and who handles it (Cloudflare, Resend, Google and GitHub, Gemini for Fred); contact `console@scoutscu.com`. Readable signed out, always light. Google requires it before Google sign-in can be published. **Every period it states is what the Worker does: change the code, change the page in the same PR** |
| Terms | — | `/terms/`, linked under the sign-in card beside Privacy: who may use the console (invited team members; guests view only), fair use (no getting past sign-in or limits, no wholesale scraping, no guest codes for other people's addresses), that readings are prototype research data and not for navigation or safety, that Fred can be wrong, and no promise of availability. Same frame as Privacy (`legal-page.tsx`) |

**Roles.** *Guest* sees every page and every setting, admin pages included, with the controls
disabled and a "view only" banner. *Member* also changes buoy settings. *Admin* also manages
people and devices. The Worker checks the role on every write ([`worker/roles.js`](worker/roles.js));
the front end's `can()` ([`web/src/lib/session.tsx`](web/src/lib/session.tsx)) only mirrors it,
and a test fails if the two disagree.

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
signal meters for freshness, hold-to-confirm for destructive actions, a 12-column grid, a bottom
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
  `-title`, `-body` with `-medium` and `-strong`, `-small` with `-medium`, `-label`, `-mono`; brand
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
none of that.

| Read (GET) | Write (POST) |
|---|---|
| `/api/session`, `/api/providers`, `/api/flash` | `/api/login`, `/api/logout`, `/api/account/sign-out-everywhere` |
| `/api/fleet` (buoys + battery estimates + slot labels) | `/api/fleet/buoys`, `/api/fleet/buoys/:id/tx-count` |
| `/api/team` | `/api/team/invites`, `…/invites/:id/revoke`, `…/users/:id/role`, `…/users/:id/reset`, `…/users/:id/disable` and `/enable` |
| `/api/devices`, `/api/audit` | `/api/devices`, `/api/devices/:id/revoke`, `/api/devices/:id/wifi-setup` |
| `/api/readings?buoy=&from=&to=&limit=`, `/api/tokens` | `/api/tokens`, `/api/tokens/:id/revoke` |
| `/api/heat-stress` (every connected buoy, last 84 days) | `/api/settings/buoys/:id/mmm` (`{lookup: true, latitude, longitude}`, `{mmm_c, latitude?, longitude?}` or `{mmm_c: null}`) |
| `/api/invites/:token`, `/api/resets/:token` | `/api/invites/:token/accept`, `/api/resets` (forgot password, `{email}`), `/api/resets/:token` |

**REST API** (Phase B, [SCO-240](https://linear.app/scout1/issue/SCO-240)): `/api/v1/buoys`, `/api/v1/buoys/:id/readings`,
`/api/v1/settings`, `/api/v1/heat-stress` and `/api/v1/buoys/:id/heat-stress` (scope `read:telemetry`; ADR-0017) and `POST /api/v1/buoys/:id/tx-count` (scope `write:settings`, owner
must be a member or admin), with a personal token from the Developer page as `Authorization: Bearer sct_…`.
A token acts with its owner's role at the time of use, so disabling or demoting someone limits
their tokens at once. Described in [`worker/openapi.json`](worker/openapi.json), served publicly at
`/api/v1/openapi.json`. Migration `0005-api-tokens.sql`.

**Firmware over WiFi** ([ADR-0016](../docs/decisions/0016-firmware-delivery-over-wifi.md),
[SCO-312](https://linear.app/scout1/issue/SCO-312)): `POST /api/v1/buoys/:id/firmware` takes a signed
`.scoutfw` bundle as `application/octet-stream` (scope `write:firmware`, owner must be an admin; image ≤ 224 KB);
`GET` the same path lists the buoy's jobs; `POST /api/v1/firmware/:job/cancel` withdraws one the buoy has
not accepted. The console checks the bundle's layout and image hash, never its signature. The buoy's
command station uses `GET /api/device/firmware`, `GET /api/device/firmware/:job` (the bytes) and
`POST /api/device/firmware/:job/status` (`{"state", "detail"}`). Migration `0016-firmware-jobs.sql`.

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
  Developer → Storage; check it before a demo.
- **Morning brief:** the daily cron (with the backup) still writes a brief from facts worked out
  in code, served at `GET /api/assistant/brief`, but the Dashboard no longer shows it. Migration
  `0012-assistant-brief.sql`.
- **Knowledge:** `scripts/build_assistant_knowledge.py` builds `worker/assistant/knowledge.json`
  (generated, not committed) from the Help page, the settings registry, `docs/hub/facts.md` and
  every tracked doc. `npm test`, `npm run dev` and the deploy workflow run it first.
- **Model:** `gemini-3.5-flash-lite` for everything. On the free tier the stronger
  `gemini-3.8-flash` allows only 20 requests a day per project, and one question takes 2–9 model
  calls. Model IDs live in one constant in `worker/assistant/model.js`; Google retires them often.
  Eval score 2026-11-05: 41/41.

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

## Open problems

The Dashboard opens with what needs someone now, the same list for everyone, and shows nothing when all is
well: a buoy **silent** by its own schedule, a serious **flag or fault** in its newest packet, or a **shore station**
with no check-in for 2 hours. Members press **I'm on it**, can take over from each other, and let go.

- Problems are worked out on each read and never stored, so they clear by themselves; there is no dismiss. A
  buoy or station taken out of service is disconnected or revoked instead.
- `problem_claims` holds who is on what; the hourly cron drops claims on problems that cleared.
- `worker/problems.js`, D1 migration `0026-problems-and-station-alerts.sql`.

## Firmware tab

`/fleet/?buoy=N&tab=firmware` shows the version in the newest reading and every update sent to that buoy.
Admins upload a signed `.scoutfw` bundle or cancel one the buoy has not accepted, as with the API below
([ADR-0016](../docs/decisions/0016-firmware-delivery-over-wifi.md)).

⚠️ **No shore station can fetch a bundle from the console yet**, so an upload waits. Use
`shore/scripts/push_firmware.py` over USB until the station side is built. The radio update itself has
never run on hardware.

## Email alerts

Opt-in, personal alerts on **Settings → Notifications** ([ADR-0015](../docs/decisions/0015-console-email-alerts.md),
[SCO-301](https://linear.app/scout1/issue/SCO-301), `worker/alerts/`). Each member or admin turns on the master switch
and builds rules: a reading **above or below** a value (in the metric's unit), a **firmware flag** appearing, or a buoy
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
- **To whom:** only the rule owner's account email. Guests cannot have rules (server-checked).
- **Caps:** `ALERT_DAILY_CAP_PERSON` (10) and `ALERT_DAILY_CAP_TOTAL` (30) a day, beside the invite caps (50), so the
  console stays at 80 of Resend's 100. A capped alert is recorded and shown on the tab, not sent.
- **Turning off:** each alert in an email has a single-use link (hashed, 30 days) to a page that turns that one rule off;
  `List-Unsubscribe` / `List-Unsubscribe-Post` let a mail client do it in one click.
- **Data:** D1 migration `0014-email-alerts.sql` (`alert_prefs`, `alert_rules`, `alert_state`, `alert_history`,
  `alert_off_links`); `0017-heat-stress.sql` rebuilds `alert_rules` to allow the `bleaching` kind, keeping state and
  off links; `0022-account-settings.sql` adds the pause, quiet hours, summary and held state; `0026-problems-and-station-alerts.sql` adds the `station` kind. History is kept 90 days.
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
- **Data:** D1 migration `0022-account-settings.sql`, which must be applied before the Worker is deployed. Existing
  sessions stay signed in and show as "Unknown device".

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
4. **Test:** invite an address you control from Team. The card should say "Email sent to …",
   the message should arrive from `console@scoutscu.com` and pass SPF and DKIM (Gmail: **Show
   original**), and Developer → Audit log should show `invite.email` with the address masked.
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
workflow**). It waits for a reviewer to approve it, then runs the tests and builds the front end.
Next it exports the live D1 database to R2 (`backups/pre-deploy-<time>-<commit>.sql.gz`, deleted
after 35 days), applies pending migrations, deploys the Worker and checks `/healthz`. The export
goes to R2, never to a GitHub artifact, because the repo is public.

**One-time setup, before the workflow first reaches `main`.** Claude cannot do it: it needs the
Cloudflare account and repo admin (`David-Chousal`).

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

Do step 2 first: GitHub creates a missing environment with no reviewer, so the first merge
would deploy without approval. Without the secrets the job stops at its first check and deploys
nothing.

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
| Admin-only **Storage** tab (Developer) | front end | Use you can't see |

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
`console.scoutscu.com` (this Worker). The site's navbar links to the console. The code side is
done (`wrangler.toml` route and `APP_URL`, the site's **Console** link, the chat Worker's origin).
Claude cannot do the steps below: they need the Cloudflare account, the GitHub repo admin, and a
purchase. Do them in this order, because the site links to the console as soon as it is
deployed.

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
7. **When OAuth apps are set up**, use `https://console.scoutscu.com/auth/<github|google>/callback`.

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

## Later phases (not built)

B: API tokens + REST API + OpenAPI ([SCO-240](https://linear.app/scout1/issue/SCO-240)) · C:
customizable dashboards · D: downloadable reports (R2) · E: nightly backups, custom domain
([SCO-241](https://linear.app/scout1/issue/SCO-241)). COR's layout editor and report composer are
the starting points for C and D. Fred, the assistant, was built 2026-11-05 (ADR-0013).
