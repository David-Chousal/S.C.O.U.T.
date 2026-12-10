# S.C.O.U.T. Console design audit, second pass (2026-12-03)

**What this is.** The second, deeper pass over the console at <https://console.scoutscu.com>. The
[first pass](console-design-audit-2026-12-03.md) covered information architecture, page-level
layout and the biggest usability gaps. This pass goes to the pixel, the token and the state:

- every CSS file and the token set;
- measured spacing and alignment on the live pages;
- error, offline, 404 and invalid-link states;
- colour-blind simulation of every status and series colour;
- text-spacing, zoom, sticky and focus behaviour;
- load performance and fonts;
- a copy and format audit across pages.

It ends with a **design contract**: the exact tokens and rules that, once implemented, take the
console from "solid" to the polish of Linear, Stripe or Vercel.

Nothing was changed: no code, commits or PRs. Findings are numbered **P2-xx** so they do not
collide with the first pass's IDs.

**How it was checked.**

- **Code.** A script read all 27 style files (`console/web/src/styles/base.css` and
  `components/*.css`, 1,564 lines) and counted every font declaration, colour, radius, shadow,
  duration, z-index, raw pixel value, focus rule and breakpoint.
- **Colour.** Every status and chart-series colour pair was run through deuteranopia and
  protanopia simulation (Machado 2009 matrices, CIELAB ΔE). Below 20 is hard to tell apart in a
  chart; below 10 is effectively the same colour.
- **Live app.** Measured as a guest in the desktop app's built-in browser: element boxes, computed
  styles, the full keyboard tab order, a WCAG 1.4.12 text-spacing injection, a 200 % zoom
  equivalent (720 × 450) and a simulated network failure on the Fleet poll. Performance numbers
  come from the Performance API.
- **Evidence labels.** *Seen* is observed live. *Code* is confirmed in source, as `file:line`.
  *Inferred* is deduced, not observed.
- **Limits.**
  - Performance was measured with the browser pane hidden, so paint timings (LCP) are
    pessimistic. Request ordering and byte counts are reliable.
  - Hover states were read from CSS, not triggered.
  - Windows forced-colours mode could not be emulated; that finding is inferred from the CSS.

## 1. Corrections to the first pass

Being pristine includes fixing our own report.

| First-pass item | Correction |
|---|---|
| D1, C1, RD3 and wireframe 6.1 name a `--failed` token | No such token exists. The status tokens are `--positive`, `--caution`, `--negative` and their `-soft` pairs (`styles/tokens.css`). Read `--failed` as `--negative` throughout. |
| A7 implied Fred's answers might not be announced | They are: each answer sits in `aria-live="polite"` (`components/assistant/fred-panel.tsx:83`). Only the `role="dialog"` on a docked, non-modal panel remains a finding. |
| "Can't reach the console" banner semantics were not checked | `Banner` sets `role="alert"` for the failed tone (`components/feedback/banner.tsx:15`). Announcement is fine. The problems are in what the banner replaces (P2-40). |
| N5 said guests land on Fleet | True right after guest sign-in. The logo and `/` lead to the Dashboard (`aria-label` "go to the Dashboard"). Only the post-sign-in redirect and the 404 page (P2-44) point at Fleet. |

## 2. Executive summary of the second pass

These are the 12 highest-impact new findings. The first pass's top 10 still stand.

| Rank | Finding | Severity | Effort |
|---|---|---|---|
| 1 | **Status colours collapse for colour-blind users.** In light mode `--negative` (#a33e25) and `--caution` (#815b1f) are ΔE 0.6 apart under deuteranopia: the same colour. "Silent" and "Late" become indistinguishable for about 1 in 12 men. | High | S |
| 2 | **Chart annotation and buoy 2 share one colour.** `--series-2` and `--annotation` are both #c54a05 (light) and #fd9a73 (dark). The moment a second buoy is deployed, its trace looks like the MMM threshold line. `--series-4` and `--series-temp` are also only ΔE 8–12 apart. | High | S |
| 3 | **One failed refresh wipes the page.** A failed 30-second poll replaces the whole Fleet table with "Can't reach the console…" and no Retry button. It comes back only on the next successful poll. Last-known data should stay, marked stale. | High | M |
| 4 | **Sticky table headers never stick.** `thead th` is `position: sticky; top: 0` (`data-table.css:4`), but the table's scroll wrapper makes it stick to a box that never scrolls vertically. On the 200-row audit log the header scrolls away (measured at −647 px). If it did stick, `top: 0` would hide it under the 52 px top bar. | Medium | S |
| 5 | **The `<kbd>`-styled brief looks like a button.** The morning brief has the key's 3 px "keybed" inner shadow (`inset 0 -3px 0 var(--line)`), so a static card reads as pressable. The same bevel is on keys, segmented controls and inputs. | Medium | S |
| 6 | **There is no type system, only declarations.** 40 different `font:` shorthand combinations, including 9 px text and five line-heights for 11 px text alone (14, 15, 16, 22 px). There are no type tokens at all. | Medium | M |
| 7 | **No motion system.** 11 durations (1 ms to 1.4 s) and 4 easings, all hard-coded. Keys jump 1 px on every hover (`transform: translateY(-1px)`), which jitters in dense tables and toolbars. | Medium | S |
| 8 | **The spacing scale is ignored as often as it is used.** 60 raw `2px`, 32 `6px`, 12 `3px`, plus 5, 7, 10, 14, 22 and 34 px in padding and gaps. On the Dashboard the vertical gaps between the five top regions are 32, 48, 50, 25 and 32 px. | Medium | M |
| 9 | **Nine container breakpoints.** 420, 520, 767, 775, 852, 860, 960, 1031/1032 and 1100 px. Pages change shape at different widths for no user-facing reason. | Medium | M |
| 10 | **Custom-select options have an invisible focus state.** `.sc-select-list .sc-menu__item:focus { outline: none; background: var(--surface-sunken) }` (`menu-tooltip.css:18`). #f1f1f0 on white is 1.13:1, against the 3:1 that WCAG 2.4.11 and 1.4.11 need. Keyboard users choosing "Transmits a day" cannot see which option is active. | High | S |
| 11 | **The 404 page is out of date and has no shell.** "The console has Fleet, Stations, Team, Audit log, Settings and Account" lists two pages that moved and omits four that exist. It drops the menu, and the page title has no "Not found". | Medium | S |
| 12 | **Shortcuts are not mnemonic.** G H is Dashboard, G P is Settings, G E is Reports, G Y is Help (`components/shell/nav.ts:14-22`). Bare E is Customize while G E is Reports. The code comment still says "G A → Analytics". | Medium | S |

## 3. Design-system findings (code)

### 3.1 Typography

| ID | What's wrong | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|
| P2-01 | 40 distinct size/line-height/weight combinations. | *Code*: census of `font:` shorthands. Most used: 13/18 w400 (12×), 14/20 w400 (11×), 12/16 w400 (11×), 11/14 w500 (8×) | Adopt the scale in section 6.1 and replace every shorthand with `font: var(--type-…)`. Add a stylelint rule (`declaration-property-value-disallowed-list` for `font` with a raw `px`) so it cannot drift back. | Medium | M |
| P2-02 | 9 px text exists (`9px/12px` w400 and w500, 2× each). | *Code*: the report builder's in-preview labels | 9 px is fine *inside the printed page preview* only if it maps to 7 pt at 100 % print. Name it `--type-print-micro` and keep it out of the app UI. | Low | S |
| P2-03 | Line-heights do not follow a rhythm: 11/14, 11/15, 11/16, 11/22; 12/16, 12/17, 12/18, 12/20; 14/20, 14/21, 14/22; 15/20, 15/22, 15/24. `body` is 14/21 while tables are 14/20. | *Code*: `base.css:3`, census | Line-heights on a 4 px grid: 12/16, 13/20, 14/20, 16/24, 20/28, 24/32, 32/40. `body` becomes 14/20. | Medium | S |
| P2-04 | Letter-spacing is applied ad hoc: `.06em` on mono caps, `-.01em`, `-.02em` and `-.03em` on headings and values. | *Code*: `base.css:7`, `overlays.css` (titles), `overview.css:9,72`, `readout.css:2` | Bake tracking into the type tokens: −0.02 em at 24 px and up, −0.01 em at 16–20 px, 0 for body, +0.06 em for caps labels only. | Low | S |
| P2-05 | Tooltips are set in **mono** 12/16 (`.sc-tip`, `menu-tooltip.css`). Settings descriptions are full sentences, and the console sets every other run of prose in the sans. | *Code* | Tooltips in sans 13/20. Keep mono for codes, IDs and numbers. | Low | S |
| P2-06 | Mono caps labels (`.sc-tag`) do triple duty: table headers, field labels, and status words ("SILENT", "DEFAULT"). Status in tracked caps shouts at the same volume as structure. | *Seen*: Fleet, Settings | Field labels and table headers stay mono caps at 12 px. Status words become sentence-case sans 13 w500 inside a pill ("Silent"). | Medium | S |

### 3.2 Colour tokens

| ID | What's wrong | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|
| P2-07 | Light `--negative` vs `--caution`: ΔE 31 for normal vision, **0.6 deutan**, 12.0 protan. Both are earth tones of similar lightness (rust #a33e25, brown #815b1f). | *Code*: tokens. Simulation below | Move caution toward a true amber with higher lightness. Light #9a6700 (about 4.9:1 on white) separates from rust by lightness, not just hue. Always pair a shape with the colour (P2-12). Re-run the token test with a CVD check added. | High | S |
| P2-08 | Dark `--negative` (#f18b71) vs `--annotation` (#fd9a73): ΔE 7.8 for normal vision. Dark `--caution` vs `--annotation`: deutan 2.9. A reference line and an error read the same. | *Code* | Make annotation a neutral or violet reference colour, distinct from every status hue. Dark #c8b6ff or a dashed `--ink-muted`. Reference lines should be quiet and dashed, never a status hue. | High | S |
| P2-09 | `--series-2` equals `--annotation` exactly, in both themes. | *Code*: `tokens.css` | Change `--annotation` (P2-08) rather than the series, so the validated series order stays intact. | High | S |
| P2-10 | `--series-4` (#9e497d) vs `--series-temp` (#b15f82): ΔE 11.8 normal (dark 8.3). With the per-variable colour on and several buoys, buoy 4 and the temperature colour look alike. | *Code* | Use per-variable colours only when one buoy is shown, and series colours only when several are. Never mix the two families in one chart. | Medium | S |
| P2-11 | Dark-mode soft tints are nearly neutral: `--negative-soft` #38373a and `--caution-soft` #363e3a. A failed banner in dark mode reads as grey, not red. | *Code*: dark block of `tokens.css` | Tint them visibly while keeping AA text: about #3a2420 for negative and #3a3020 for caution, checked against `--ink` at 4.5:1. | Medium | S |
| P2-12 | Status is encoded by colour plus a word in some places (Fleet "SILENT"), colour plus a dot elsewhere (Dashboard), and signal bars elsewhere again. | *Seen* | One status glyph set used everywhere: Live ● filled circle, Late ◐, Silent ■ filled square, Not heard ○, Disconnected ⊘. Always glyph + word + colour. | Medium | S |
| P2-13 | Raw colours outside tokens: key bevel `rgba(0,0,0,.28)` and `.14`/`.2` hover shadows (`key.css:5,9-11`), `guide.css:60`, `console.css:79` (#fff). In dark mode a black bevel on near-black keys disappears, so primary keys lose their edge. | *Code* | Add `--bevel` and `--shadow-1`/`--shadow-2` tokens with per-theme values. A dark bevel of `rgba(0,0,0,.5)` plus a 1 px top highlight `rgba(255,255,255,.06)` keeps the key shape. | Low | S |
| P2-14 | The report builder re-declares the light palette as hex (`report-builder.css:23`). It is correct, since paper is always light, but it will silently drift when tokens change. | *Code* | Generate `--paper-*` tokens from the same exporter (`scripts/export_console_tokens.py`) and reference them. | Low | S |
| P2-15 | No `::selection` colour, so selection is the browser default blue on stone. No `scrollbar-color` per theme: dark mode shows light OS scrollbars where `color-scheme` is not inherited by overflow boxes. | *Seen*: computed `::selection` transparent. *Code*: `color-scheme` is set on `:root` only | `::selection { background: var(--accent-soft); color: var(--ink) }`. `scrollbar-color: var(--line-strong) transparent` on scroll containers. | Low | S |
| P2-16 | No `<meta name="theme-color">`, no `apple-touch-icon` and no web manifest. Only an SVG favicon. On phones the browser chrome stays white in dark mode, and "Add to Home Screen" gets a screenshot icon. | *Seen*: `<head>` | Add `theme-color` for light and dark (media attributes), a 180 px PNG touch icon and a minimal manifest (`display: standalone`). For a field tool this makes the phone experience feel native. | Low | S |
| P2-17 | No `@media (forced-colors: active)` rules. Selected segments, pressed states and some focus rings rely on background or `box-shadow`, which Windows High Contrast removes. | *Inferred*: no forced-colors rules; `layout-editing.css:99,103` and `shell.css:33` use box-shadow focus | Under forced colours, give selected segments `outline: 2px solid Highlight` and use `outline` (not `box-shadow`) for every focus ring. | Low | S |

**Simulation results** (CIELAB ΔE; pairs under 20 only):

| Pair | Normal | Deuteranopia | Protanopia |
|---|---|---|---|
| light negative / caution | 31.0 | **0.6** | 12.0 |
| light caution / annotation | 41.8 | 20.3 | **8.7** |
| light positive / negative | 78.2 | 28.7 | 14.3 |
| dark negative / annotation | **7.8** | **6.8** | **7.9** |
| dark caution / annotation | 24.9 | **2.9** | 11.1 |
| dark negative / caution | 30.1 | **9.7** | 19.0 |
| series-2 / annotation (both themes) | **0.0** | **0.0** | **0.0** |
| light series-4 / series-temp | 11.8 | 10.9 | 11.5 |
| dark series-4 / series-temp | **8.3** | **4.5** | **6.1** |
| dark series-1 / series-5 | 17.1 | 13.7 | 14.1 |
| dark series-3 / series-turb | 41.3 | **9.3** | 10.4 |

### 3.3 Spacing, sizing and shape

| ID | What's wrong | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|
| P2-18 | Raw pixel values in spacing properties: 2 px ×60, 1 px ×50, 6 px ×32, 4 px ×32, 3 px ×12, 5 px ×6, 7 px ×2, 10 px ×3, 14 px ×4, 22 px, 34 px ×2. | *Code*: census | Allow only `--space-*` in padding, margin and gap. Add `--space-0-5: 2px` for hairline nudges and `--space-5: 20px`, `--space-10: 40px`, `--space-12: 48px`. Snap 3→4, 5→4, 6→8 (or 4), 7→8, 10→12, 14→16, 22→24. | Medium | M |
| P2-19 | Dashboard vertical rhythm, measured: H1 → brief 32 px, brief → range 48 px, range → tabs 50 px, tabs → first bay 25 px, bay → bay 32 px. | *Seen*: element boxes at 1440 | Page header → first region `--space-6` (24). Region → region `--space-8` (32). Control row → content `--space-4` (16). Result: 24 / 32 / 16 / 32 / 32. | Medium | S |
| P2-20 | Five control heights on one page: 18, 21, 28, 32 and 34 px. The time-range segments are 32 px while the Customize key beside the tabs is 28 px and other keys are 34 px. Tokens say `--control` 34, `--control-sm` 28. | *Seen*: measured. *Code*: `key.css`, `segmented.css` | Two heights only: 32 px (default, every key, segment, input and select) and 24 px (inline and table-row actions). On touch (`pointer: coarse`) everything becomes 44 px through `--control-touch`. Read keys' heights from the tokens instead of the hard-coded 34/28 in `key.css`. | Medium | S |
| P2-21 | Segment widths follow their label (41–56 px), so the range control looks ragged. | *Seen*: 52, 45, 55, 56, 41, 41 px | `min-width: 48px; justify-content: center` per segment, so every option is the same width. | Low | S |
| P2-22 | Token drift between design values and the live app: `--topbar` is 56 px but the bar renders at 52. `--sidebar` is 232 px but content starts at 248. `--row` is 40 px but Fleet rows are 46. `--dialog` is 480 but the analysis dialog is 980. | *Seen* vs *Code* | Make the components read the tokens (`height: var(--topbar)`, `grid-template-columns: var(--sidebar) 1fr`, `min-height: var(--row)`), and add `--dialog-wide`. A token nobody reads is documentation, not a system. | Medium | S |
| P2-23 | Radii: `--radius-sm` (2 px) 42 uses, plus raw `2px` 11×, `1px` 3×, `10px` once, `50%` 5×. | *Code* | Raw `2px` becomes `var(--radius-sm)`; `50%` becomes `var(--radius-full)`. Decide whether 10 px (one place) is intentional; if not, `--radius-md`. | Low | S |
| P2-24 | Elevation has one token (`--shadow-pop`) but 18 distinct `box-shadow` values, mixing bevels, rings and drop shadows. | *Code*: census | Three families. **Bevel** for keys only (`--bevel`). **Elevation:** `--shadow-1` for hover and cards, `--shadow-pop` for menus and dialogs. **Ring:** focus only, via `outline`. Nothing else casts a shadow. | Low | M |
| P2-25 | The morning brief, segmented controls and inputs carry the key's 3 px bevel, so containers look pressable. | *Seen*: brief `box-shadow: inset 0 -3px 0` | Bevel only on things you press. The brief becomes a flat card: 1 px `--line` border, 16 px padding, 4 px radius, no bevel. | Medium | S |
| P2-26 | Nine container breakpoints (section 2, rank 9). | *Code*: `@container page (...)` | Three: compact under 640 px, medium 640–1023, expanded 1024 and up. Expose them as custom media or a mixin. Every layout change happens at one of the three. | Medium | M |
| P2-27 | 10 `!important` declarations (`connections.css:11-12`, `layout-editing.css:16,92,108-109`, `overview.css:61-62`, `report-builder.css:38`, and the reduced-motion kill in `base.css:13`). | *Code* | Keep the reduced-motion one. Each of the others marks a specificity fight; replace it with a modifier class or `:where()`. | Low | S |

### 3.4 Motion and interaction feel

| ID | What's wrong | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|
| P2-28 | 11 durations (1 ms, 60, 80, 120, 180, 200, 220, 240, 500 ms, 1.4 s) and 4 easings (`ease`, `ease-in`, `ease-out`, `cubic-bezier(.2,.7,.2,1)`). | *Code*: census | Motion tokens: `--dur-1: 80ms` (press, hover colour), `--dur-2: 160ms` (menus, tooltips, toasts in), `--dur-3: 240ms` (panels, drawers, sidebar). `--ease-out: cubic-bezier(.2,.7,.2,1)`, `--ease-in: cubic-bezier(.4,0,1,1)`. Nothing else. | Low | S |
| P2-29 | Every key lifts 1 px and gains a drop shadow on hover (`key.css:5`). In a toolbar of six keys, moving the pointer across makes the row ripple, and table actions shift under the cursor. | *Code* | Hover changes colour only (`--surface-sunken` fill on secondary keys, a darker accent on primary). Keep the 1 px press-down on `:active`, which is the satisfying part. | Medium | S |
| P2-30 | Tooltips show after 500 ms and hide at 120 ms (`fields.css:9-11`). Linear and Stripe show the first tooltip at about 400 ms, and *subsequent* ones instantly while the pointer moves between controls. | *Code* | Add a "warm" state: once one tooltip has shown, others show with 0 ms delay for 1 s. | Low | S |
| P2-31 | The signal meter's `sc-contact-pulse` animates `infinite` at 1.4 s (`signal-meter.css:17`). It is respected under reduced motion, but a perpetual pulse in a table is distracting for everyone else. | *Code* | Pulse three times when a new packet arrives, then stay still. | Low | S |
| P2-32 | Toasts drop from the top centre with centred text, `min-width: 200px; max-width: 320px`. Centred multi-line text is hard to scan, 320 px truncates "Email sent to …", and there is no action slot (Undo, Open). | *Code*: `feedback.css` | Bottom-right on desktop and bottom-centre above the phone bar, left-aligned, 360 px wide, an optional action key, and a 5 s timeout that pauses on hover and focus (WCAG 2.2.1). | Low | M |

### 3.5 Focus and keyboard

| ID | What's wrong | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|
| P2-33 | Focus ring offsets vary: −2, −1, 0, 1, 2, 3 and 4 px across 40 rules. Two token names (`--focus` and `--accent`) are used for the same colour. | *Code*: focus census | One rule in `base.css`: `outline: 2px solid var(--focus); outline-offset: 2px`. Inset (−2 px) only where a ring would be clipped (segments, list rows). Delete the 30-odd per-component copies. | Low | S |
| P2-34 | Custom-select options lose the outline and rely on a 1.13:1 background (section 2, rank 10). | *Code*: `menu-tooltip.css:18` | The active option uses `--accent-soft` fill plus a 2 px `--accent` inset left bar. That is ≥ 3:1 in both themes. | High | S |
| P2-35 | 14 tab stops before the first control in `main` on the Dashboard (logo, account, Ask Fred, 9 menu links, collapse, resize handle). | *Seen*: tab-order script | A skip link (first-pass A2). Also take the menu-resize handle out of the tab order unless it is focused through its own shortcut; it is a rare action. | Medium | S |
| P2-36 | Shortcuts: G H Dashboard, G F Fleet, G S Stations, G R Readings, G E Reports, G T Team, **G P** Settings, G D Developer, **G Y** Help. Bare E is Customize, bare A is Fred. The comment in `use-go-shortcuts.ts:13` still says "G A → Analytics". There is no `?` overlay that lists them. | *Code*: `nav.ts:14-22` | G D Dashboard, G F Fleet, G S Stations, G R Readings, **G E** Reports (as now), G T Team, **G ,** Settings (macOS convention), G A Activity, **?** opens a shortcuts sheet. Move Developer to G V ("dev"). Fix the comment. | Medium | S |
| P2-37 | The "Ask Fred" key keeps its resting look while the panel is open. | *Seen* | Pressed state while open (first-pass FR1). | Low | S |

## 4. Live-app findings

### 4.1 Shell (top bar, menu, bottom bar)

| ID | What's wrong | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|
| P2-38 | Menu icons carry the wrong meaning. Fleet uses the `analytics` bar-chart glyph, Readings a database cylinder, Reports a download arrow (`export`), Developer an external-link arrow. | *Code*: `nav.ts:14-22` | Fleet: a buoy or anchor glyph. Readings: a table grid. Reports: a document with lines. Developer: `</>`. Dashboard keeps the layout glyph. Draw them all at 16 px on the same 1.5 px stroke, square-cap grid as the rest (`icons.css`). | Low | S |
| P2-39 | At 720 × 450 (the 200 % zoom equivalent of 1440 × 900), fixed chrome takes 99 px of 450: 22 % of the screen. That is the 52 px top bar plus the 47 px bottom bar, which appears at that width. | *Seen* | Under 480 px of viewport *height*, hide the top bar on scroll-down and reveal it on scroll-up (as Safari does). | Low | M |

### 4.2 States: error, stale, empty, 404, invalid link

| ID | What's wrong | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|
| P2-40 | A failed background poll discards the table and shows only "Can't reach the console. Check your connection and try again." There is no Retry key; it recovers silently on the next good poll. | *Seen*: `fetch` forced to fail on Fleet | Keep last-known data, greyed to 60 % opacity, with a caution banner above it: "Couldn't refresh · showing data from 21:03:12 · Retry". Only a *first* load failure shows the full-page error, and it has a Retry key. | High | M |
| P2-41 | Pages that refresh every 30 s (Fleet, Stations) never say when the data is from. | *Seen* | A quiet "Updated 12 s ago" in the bay head (13 px `--ink-muted`). It ticks, and turns caution past 90 s. | Medium | S |
| P2-42 | The banner icon does not follow its tone: failed banners use the warning triangle (`icon = "warning"` default, `banner.tsx:12`). | *Code* | Map icons to tones: failed ⊗, caution △, info ⓘ, ok ✓. | Low | S |
| P2-43 | Guest Notifications: the full alert builder (presets, five fields, Add alert) is shown to an account that "can't have email alerts". The header still says "Sent to design-audit@example.com". | *Seen* | For guests: one sentence and a "What alerts can do" preview image or list. No disabled form. | Medium | S |
| P2-44 | 404: no app shell, out-of-date copy (section 2, rank 11), the action goes to Fleet, the title is just "S.C.O.U.T. Console", and the hatched well fills the width. | *Seen*. *Code*: `app/not-found.tsx:7` | Render inside the shell. Title "Not found · S.C.O.U.T. Console". Copy: "There's no page at /does-not-exist/." Actions: "Go to the Dashboard" (primary) and "Search with ⌘K". The list of pages goes; the menu is right there. | Medium | S |
| P2-45 | Invalid invite: clear message, but no next step beyond "Go to sign in". The page title stays "Accept invite". | *Seen* | "Ask the person who invited you for a new link; invites last 7 days." Title "Invite not valid · S.C.O.U.T.". | Low | S |
| P2-46 | The view-only line in the top bar is per-page and stale within a page. On Settings › Notifications and › This browser it still reads "renaming a buoy, changing its settings or its MMM needs the member role". | *Seen* | Covered by the first pass's one-pill approach. The message must follow the tab, or say one general thing. | Medium | S |
| P2-47 | Loading is a mono status line ("CHECKING YOUR SESSION…"), while a hatched skeleton style (`.sc-skel`) already exists but is not used for first paint. | *Seen*. *Code*: `feedback.css` | Use skeleton bays shaped like the real content: KPI blocks 24 px tall, table rows 40 px. Show them only after 200 ms, so fast loads do not flash. | Medium | S |

### 4.3 Tables (all pages)

| ID | What's wrong | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|
| P2-48 | Sticky headers do not stick (section 2, rank 4). | *Seen*: audit log header at −647 px after scrolling 900 px | Either let the page scroll and stick headers at `top: var(--topbar)` (removing `overflow` from the wrapper on the vertical axis), or give long tables their own fixed-height scroll region (`max-height: calc(100vh - 200px)`). The first is simpler and matches Linear. | Medium | S |
| P2-49 | Rows have hover backgrounds but are not clickable (Fleet, Stations, Team), so the hover promises an action that does not exist. | *Code*: `data-table.css` hover rule. *Seen* | Row hover only where the row is a link (after the first pass's buoy page). Elsewhere, no hover. | Low | S |
| P2-50 | No sorting anywhere, though `th[aria-sort]` is styled (`data-table.css:5`). | *Code* | Sortable headers on Fleet (status, last heard), the audit log (when) and Readings (taken). Sort status by severity, not alphabetically. | Low | M |
| P2-51 | No zebra striping, no row dividers on the Dashboard health table, and 1 px `--line` dividers elsewhere. Dense numeric tables (Readings, 50 rows) are hard to track across 1144 px. | *Seen* | Keep the dividers. Cap width (first pass L1), and highlight the hovered row in Readings even though it is not clickable; that is the one exception to P2-49, for reading across. | Low | S |

### 4.4 Report builder

| ID | What's wrong | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|
| P2-52 | The page header shows the report name twice: "S.C.O.U.T." eyebrow, then "Weekly field summary", then the subtitle "Weekly field summary" again. | *Seen*: template preview | When the subtitle equals the title, omit it. The default subtitle should be the buoys and period ("SCOUT-01 · 4 Nov – 4 Dec 2026"). | Low | S |
| P2-53 | Units are spaced inconsistently in the report ("21.06°C", "—FAU", "4.05V") versus the app ("21.06 °C", "4.05 V"). "—FAU" glues the dash and unit. | *Seen* | Always a thin space before units ("21.06 °C", per SI). No unit after a missing value: just "—". | Medium | S |
| P2-54 | Report charts use different tick logic from the Dashboard: the report shows round ticks (21.0, 21.3, 21.5, 21.8) while the Dashboard shows thirds. Both use MM-DD dates. | *Seen* | One chart module for app and PDF (first pass S3), so a fix lands everywhere. | Medium | M |
| P2-55 | "Weekly field summary" applied to a 30 d range keeps the "Weekly" name with no hint of the mismatch. | *Seen* | Templates carry a default range. Applying one sets it, and the toolbar shows "Template default: 7 d". | Low | S |
| P2-56 | Empty "Notes" and "Turbidity (FAU) — No readings in this range" blocks print as-is. | *Seen* | In Print and PDF, skip empty text blocks and collapse no-data charts into a one-line note. | Low | S |
| P2-57 | The selected template is not highlighted in the Templates list after "Use". | *Seen* | Mark the active template with the `--accent` left bar and "In use". | Low | S |

### 4.5 Settings details

| ID | What's wrong | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|
| P2-58 | Units hang outside fields: "Set a value °C", "Never h". With the placeholder "Never", the row reads "Never h". | *Seen*: Notifications | Units as an inline suffix inside the input's border (`padding-right: 32px` with an absolutely positioned unit). Use "Don't repeat" as a select option instead of an empty number meaning never. | Medium | S |
| P2-59 | In the alert editor the builder comes first and the list of your alerts last ("No alerts yet. Start from a preset or build one above."). | *Seen* | The list comes first. An "Add alert" key opens the builder in a drawer, with presets as the drawer's first step. | Medium | M |
| P2-60 | The tab is called "This browser" but its section is called "Page settings". The example time is a stale fixed date ("2026-10-26 16:10 UTC"). The switch shows only "OFF" as a tiny mono caption. | *Seen* | Section title "This browser". Example uses the current time. The switch shows its label on the right, with the state given by the switch itself (no "OFF" text) and `aria-checked`. | Low | S |
| P2-61 | Account says "Signing in with GitHub or Google under this same verified email links it to this account", but no GitHub or Google sign-in is offered (first pass AU1). | *Seen* | Show the sentence only when a provider is configured. | Low | S |

### 4.6 Performance

| ID | What's wrong | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|
| P2-62 | Data requests start late and in two waves. `/api/session` starts at 612 ms, after the load event. The five data calls follow at 674 ms, and `/api/readings` waits for `/api/fleet` (776 ms). Data cannot render before about 850 ms even on a fast connection. | *Seen*: resource timing | Start `/api/session` and the page's data calls in parallel at module load, not after hydration and session. Cache the session (first pass D14). Consider a single `/api/dashboard` endpoint that returns fleet, settings and heat stress in one round trip. | Medium | M |
| P2-63 | Good, keep: TTFB 35 ms, DOMContentLoaded 82 ms, CLS 0.000 (fonts are preloaded and self-hosted, with size-adjusted fallbacks), document 3.9 KB. | *Seen* | Protect it with a CI budget (CLS under 0.05, JS under 200 KB gzipped on non-Reports pages). | — | — |

## 5. Copy and format audit

### 5.1 Dates and times

Seven formats for the same instant across the console:

| Where | Format seen |
|---|---|
| Morning brief | "Wed 18 Nov, 21:03 UTC" |
| Readings table | "2026-11-18 21:03 UTC" |
| Dashboard latest readings | "11-18 21:03" (zone in header) |
| Chart axes | "11-18" |
| Station Info | "2026-11-18 06:23 UTC" |
| Audit log | "2026-11-19 06:45 UTC" |
| Report header | "Made 2026-12-04 05:25 UTC" |

**Rule:**

- **Tables:** "18 Nov 21:03" with the zone in the column header.
- **Prose:** "Wed 18 Nov, 21:03 UTC".
- **Axes:** "18 Nov" (or "Nov" for long spans).
- **Exports:** ISO 8601 only.
- **Year:** add it only when it is not the current year.

### 5.2 Relative times

"15 d ago", "18 h ago", "in 3 h 6 min", "since 15 d ago" (Housing seal: ungrammatical) and "up 4 min".

**Rule:** "15 days ago" in prose and "15 d" in dense cells, "in 3 h 6 min", "since 18 Nov".
Never "since … ago".

### 5.3 Units

| Seen | Rule |
|---|---|
| °C with and without a space ("21.06 °C" / "21.06°C") | Always a thin space before the unit |
| V on the Dashboard, mV in Settings | Pick one, V |
| "%" with a space ("56 %") | Same rule: a thin space, per SI and the README |
| FAU for turbidity in Readings, V on the Dashboard | One unit, labelled "uncalibrated" while it is volts |
| "°C-wk" in the heat-stress header | Write "°C-weeks" in full |

### 5.4 Vocabulary

| Concept | Words in use | Use |
|---|---|---|
| A radio message | packet, transmission, transmit, reading | **Packet** for radio, **reading** for a stored row |
| Schedule | "3 a day", "Transmits a day", "transmit count", "slots" | **"3 packets a day"** |
| Not heard | Silent, Never heard, Not heard | **Silent** (was heard, now quiet) vs **Never heard** |
| Settings state | default, Pending, Confirmed, In sync | **In sync / Pending / Rejected / Default** |
| Person | email (masked), name, "you" | **Name** everywhere, email only on Team |

### 5.5 Capitalisation and tone

- **Case.** Sentence case is used almost everywhere (good). Exceptions are the mono-caps tags,
  which are a style, not copy. Keep it that way.
- **Bare dashes.** Replace "—" with a reason where one is known: "No MMM", "Not measured",
  "No data".
- **Error tone.** It is good ("Can't reach the console…"), but every error needs a verb the user
  can act on: Retry, Ask an admin, or Open settings.

## 6. The design contract: what "exquisite" means here

Implementing this section, plus the first pass's redesigns, is the finish line. Each rule is
checkable.

### 6.1 Type tokens

| Token | Size/line | Weight | Tracking | Use |
|---|---|---|---|---|
| `--type-display` | 32/40 | 700 | −0.02 em | Page H1 |
| `--type-value` | 24/32 | 700 | −0.02 em | KPI and metric values (tabular) |
| `--type-title` | 16/24 | 600 | −0.01 em | Bay and dialog titles |
| `--type-body` | 14/20 | 400 | 0 | Body, table cells, inputs, keys (500) |
| `--type-small` | 13/20 | 400 | 0 | Captions, help, tooltips, secondary lines |
| `--type-label` | 12/16 mono | 500 | +0.06 em caps | Field labels, table headers, eyebrows |

All numbers in `--type-value`, tables and readouts use `font-variant-numeric: tabular-nums`.
Units are 0.6 em, `--ink-muted`, with a thin space before them.

### 6.2 Space, size and shape

| Group | Tokens | Values |
|---|---|---|
| Space | `--space-0-5` … `--space-12` | 2, 4, 8, 12, 16, 20, 24, 32, 40, 48 px. Nothing else in padding, margin or gap |
| Control | `--control`, `--control-sm`, `--control-touch` | 32, 24, 44 px |
| Row | `--row` | 36 px, as shipped in `tokens.json` (44 px on `pointer: coarse`). Corrected 2026-12-10 from 40 px ([ADR-0020](../decisions/0020-public-site-design-contract.md) §1.3) |
| Radius | `--radius-sm`, `--radius-md`, `--radius-full` | 4, 6, 999 px, as shipped in `tokens.json` since 2026-12-09. Corrected 2026-12-10 from 2, 4 ([ADR-0020](../decisions/0020-public-site-design-contract.md) §1.3) |
| Elevation | `--bevel`, `--shadow-1`, `--shadow-pop` | Keys only; hover and cards; menus and dialogs |
| Motion | `--dur-1/2/3`, `--ease-out`, `--ease-in` | 80, 160, 240 ms |
| Breakpoints | compact, medium, expanded | under 640, 640–1023, 1024 and up |

### 6.3 Page rhythm

Each page follows the same vertical rhythm:

```text
topbar 52 ─┐
           │ 24  (--space-6)
H1 32/40   │
           │ 24
controls row (range, actions)   height 32
           │ 16
region     ─ 2 px rule, 12 px, title 16/24, 16, content
           │ 32  (--space-8) between regions
region …
           │ 48  page bottom padding
```

- **Width.** Content max-width is 1040 px for list pages and full width for Dashboard and Reports.
- **Gutters.** 24 px gutters on expanded and medium, 16 px on compact.

### 6.4 Component rules

| Component | Rule |
|---|---|
| Key (button) | 32 px. Hover is colour only, press is 1 px down. One primary per view. Disabled is 55 % opacity with no dashes. Busy is a spinner replacing the icon, with the label kept |
| Segmented control | 32 px, equal-width segments of at least 48 px, `role="radiogroup"`, arrow keys move |
| Input and select | 32 px, unit suffix inside, label above in `--type-label`, help below in `--type-small`, error below in `--negative` with an icon |
| Table | Fixed layout with shared column tokens. Numbers right-aligned and tabular. Header sticks under the top bar. Row hover only if the row is a link. 40 px rows |
| Status | Glyph + word + colour, from one map (P2-12) |
| Banner | Tone matches icon, and there is always an action when the user can do something |
| Toast | Bottom-right, left-aligned, 360 px, optional action, pauses on hover |
| Dialog | 480 px (form) or 960 px (data), title 16/24, footer right-aligned with the primary last |
| Empty state | What is missing, why, and a key to fix it. Never just "No data" |
| Chart | Nice ticks (1, 2, 2.5, 5 × 10ⁿ), unit on the axis, day labels at midnight, gaps shaded and labelled, annotation dashed in a non-status colour, crosshair tooltip in sans 13/20 |
| Focus | One ring: 2 px `--focus` outline, 2 px offset (inset only when clipped). Never a background-only focus |

### 6.5 Definition of done for any console screen

A screen is done when all twelve hold:

1. It answers its main question above the fold at 1440 × 900 and at 375 × 812.
2. No horizontal page scroll at 320 px.
3. Every value has a unit, every time has a zone, and every number is tabular.
4. Every empty, loading, error and stale state is designed and has an action.
5. Every interactive element is reachable by keyboard, has a visible ring, and is at least
   24 × 24 (44 × 44 on touch).
6. Light and dark both pass AA text contrast, and status colours stay distinct under the CVD
   check.
7. Only tokens: no raw colour, size, space, radius, shadow or duration.
8. Copy follows section 5.
9. `prefers-reduced-motion` and `forced-colors` both work.
10. CLS under 0.05, and data requests start in parallel.
11. A guest sees the same layout as a member, with an explanation instead of a dead control.
12. It looks intentional in a screenshot next to Linear's or Stripe's equivalent screen.

## 7. Backlog for the second pass

| ID | Area | Finding | Severity | Effort | Suggested Linear title |
|---|---|---|---|---|---|
| P2-07 | Tokens | Negative and caution identical under deuteranopia | High | S | firmware: separate console caution and negative colours for colour-blind users |
| P2-08 / P2-09 | Tokens | Annotation equals series 2 and is close to negative | High | S | firmware: give chart annotation a non-status colour |
| P2-34 | Components | Select options have a 1.13:1 focus state | High | S | firmware: make custom select focus state visible |
| P2-40 | States | Failed poll wipes last-known data, no Retry | High | M | firmware: keep stale data visible when a console refresh fails |
| P2-48 | Tables | Sticky table headers never stick | Medium | S | firmware: fix sticky table headers under the top bar |
| P2-01 / P2-03 / P2-04 | Type | 40 font declarations, no type tokens | Medium | M | firmware: add console type tokens and replace raw font declarations |
| P2-18 / P2-19 | Space | Off-scale spacing and uneven page rhythm | Medium | M | firmware: put console spacing on the token scale |
| P2-20 / P2-21 | Controls | Five control heights; ragged segments | Medium | S | firmware: standardise console control heights to 32 and 24 px |
| P2-22 | Tokens | Topbar, sidebar, row and dialog tokens unused | Medium | S | firmware: make shell and table components read their size tokens |
| P2-25 | Components | Static brief carries the key bevel | Medium | S | firmware: remove key bevel from non-pressable containers |
| P2-26 | Layout | Nine container breakpoints | Medium | M | firmware: reduce console container breakpoints to three |
| P2-29 | Motion | Keys jump 1 px on hover | Medium | S | firmware: make key hover colour-only |
| P2-36 | Keyboard | Non-mnemonic G shortcuts, no shortcut sheet | Medium | S | firmware: remap console go-to shortcuts and add a shortcut sheet |
| P2-41 | States | No "updated" time on polling pages | Medium | S | firmware: show last refresh time on fleet and stations |
| P2-43 | Settings | Guests see a full, unusable alert builder | Medium | S | firmware: replace guest alert builder with an explanation |
| P2-44 | States | Stale 404 page outside the shell | Medium | S | firmware: rebuild the console 404 page inside the shell |
| P2-46 | Shell | View-only note wrong on some Settings tabs | Medium | S | firmware: show the right view-only note per settings tab |
| P2-47 | States | Text loading line instead of skeletons | Medium | S | firmware: use skeleton bays for console first paint |
| P2-53 | Reports | Unit spacing and "—FAU" | Medium | S | firmware: format units consistently in reports |
| P2-54 | Charts | Report and dashboard tick logic differ | Medium | M | firmware: share one chart module between dashboard and reports |
| P2-58 / P2-59 | Settings | Units outside fields; builder before list | Medium | M | firmware: redesign the alert editor around the alert list |
| P2-62 | Performance | Session and data requests waterfall | Medium | M | firmware: fetch console session and page data in parallel |
| P2-06 / P2-12 | Status | Status in shouting caps, three encodings | Medium | S | firmware: unify console status glyphs and labels |
| P2-11 | Tokens | Dark soft tints read as grey | Medium | S | firmware: tint dark-mode status backgrounds |
| P2-10 | Tokens | Series 4 close to temperature colour | Medium | S | firmware: keep series and variable colours out of the same chart |
| P2-35 | Keyboard | 14 tab stops before content | Medium | S | firmware: shorten console tab order before main content |
| P2-02 | Type | 9 px text in the UI | Low | S | firmware: limit 9 px type to the print preview |
| P2-05 | Type | Tooltips in monospace | Low | S | firmware: set console tooltips in sans |
| P2-13 / P2-24 | Tokens | Raw shadows; 18 shadow values | Low | M | firmware: add bevel and elevation tokens |
| P2-14 | Tokens | Report paper palette hard-coded | Low | S | firmware: generate report paper tokens from the exporter |
| P2-15 | Polish | No selection colour or themed scrollbars | Low | S | firmware: theme text selection and scrollbars |
| P2-16 | Polish | No theme-color, touch icon or manifest | Low | S | firmware: add console theme-color, touch icon and manifest |
| P2-17 | A11y | No forced-colors support | Low | S | firmware: support Windows forced-colours mode |
| P2-23 / P2-27 | CSS | Raw radii and !important | Low | S | firmware: replace raw radii and remove avoidable important rules |
| P2-28 | Motion | 11 durations, 4 easings | Low | S | firmware: add console motion tokens |
| P2-30 | Motion | Tooltip delay never warms | Low | S | firmware: show follow-on tooltips without delay |
| P2-31 | Motion | Signal meter pulses forever | Low | S | firmware: limit signal meter pulse to new packets |
| P2-32 | Feedback | Centred, narrow toasts with no action | Low | M | firmware: redesign console toasts with actions |
| P2-33 | Focus | Many focus-ring variants | Low | S | firmware: consolidate console focus ring styles |
| P2-37 | Fred | Ask Fred has no open state | Low | S | firmware: show pressed state on Ask Fred while open |
| P2-38 | Shell | Menu icons mean the wrong thing | Low | S | firmware: redraw console menu icons |
| P2-39 | Shell | Fixed chrome takes 22 % at 200 % zoom | Low | M | firmware: auto-hide console top bar on short screens |
| P2-42 | Feedback | Banner icon ignores tone | Low | S | firmware: match banner icons to their tone |
| P2-45 | Auth | Invalid invite has no next step | Low | S | firmware: add next step to invalid invite page |
| P2-49 / P2-51 | Tables | Hover on non-clickable rows | Low | S | firmware: limit table row hover to linked rows |
| P2-50 | Tables | No sorting | Low | M | firmware: add sortable columns to fleet, readings and audit |
| P2-52 / P2-55 / P2-56 / P2-57 | Reports | Duplicate title, template range, empty blocks, active template | Low | S | firmware: polish report template headers and empty blocks |
| P2-60 / P2-61 | Settings | Tab naming, stale example, OAuth sentence | Low | S | firmware: tidy settings browser and account tabs |
| Section 5 | Copy | Seven date formats; mixed units and vocabulary | Medium | M | docs: add a console copy and format guide |

The `firmware` area follows the first pass's note: Linear's area list has no `console` value, and
`firmware` is the nearest csen area.
