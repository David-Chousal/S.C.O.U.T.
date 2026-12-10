# S.C.O.U.T. public site design audit against the console contract (2026-12-09)

> **Update 2026-12-10** — Built in one PR ([#405](https://github.com/David-Chousal/S.C.O.U.T./pull/405)),
> every step of section 5. Step 14 was built after David ruled that links inside running text
> keep their underline. Results, measurements and the remaining gaps are in
> [section 7](#7-measurements-during-the-migration).
>
> **Update 2026-12-09** — David answered the 19 questions the same day. The answers are in
> [section 4](#4-gaps-and-questions-the-contract-does-not-answer), codified in
> [ADR-0020](../decisions/0020-public-site-design-contract.md), and the transition plan in
> section 5 is re-cut to them. The findings in section 3 are unchanged.

**What this is.** An audit of the public site at <https://scoutscu.com> against the console design
contract, which [ADR-0019](../decisions/0019-console-design-contract.md) made binding and
[audit 2 §6](console-design-audit-pass-2-2026-12-03.md#6-the-design-contract-what-exquisite-means-here)
spells out. It ends with a plan for moving the site onto that contract in small PRs.

The contract is treated as settled. Where the site needs something the contract does not cover,
or where a console rule may not suit a public page, this report asks a question in
[section 4](#4-gaps-and-questions-the-contract-does-not-answer) and proposes nothing.

Nothing was changed: no site, console or token code, no commits and no PRs. Findings are
numbered **S-xx**, so they do not collide with the console audits' IDs.

**How it was checked.**

- **Code.** A script built the site's CSS (`theme.styles()`, 40 KB) and counted every font
  declaration, colour, spacing value, radius, shadow, duration and breakpoint outside the
  generated token blocks. It also listed every custom property the CSS reads and compared the
  names and values with `console/web/design/tokens.json`. Inline `style=""` attributes were
  counted in the page builders and in the live HTML.
- **Live site.** Home, Technology, Science and About, plus the retired `/analytics/`, `/fleet/`
  and `/fleet/?buoy=1` URLs, in the desktop app's built-in browser at the console's three
  breakpoints: 1440 × 900 (expanded), 800 × 1000 (medium) and 375 × 812 (compact). A script
  read computed styles: the distinct type combinations, element boxes, interactive targets under
  24 × 24 and 44 × 44, and horizontal overflow.
- **Console, for the handoff.** The live console was opened from the site's nav link
  (the browser held a guest session) to compare the ground, type and status display.
- **Evidence labels**, as in the console audits: *Seen* is observed live. *Code* is confirmed
  in source, as `file:line`. *Inferred* is deduced, not observed.
- **Limits.**
  - The site has no dark theme, only a night ground on the hero and the Home live band
    (`[data-ground="night"]`, `.card-ink`), so "day and night" means those sections.
  - Contrast was scripted on solid grounds only. Text over photographs (hero, photo credits)
    gave false readings and was not judged. The site's own `test_accessibility.py` already gates
    light-ground text at 4.5:1.
  - LCP and CLS were not re-measured in this pass. The first PR in the plan records them.
  - Hover states were read from CSS, not triggered.

## 1. Summary

The site is **one colour system away from the console, but a different system in everything
else.** Its colours come from the same Tideline source that `scripts/export_console_tokens.py`
reads, so status, alert and accent hues match. Type, space, size, shape, motion and breakpoints
were never brought over: the site still runs on the pre-console Tideline scale from
[design-system.md](design-system.md), and in two places the same token name means a different
value.

| Measure | Site today | Console contract |
|---|---|---|
| Findings | **38**: 3 High, 19 Medium, 16 Low | — |
| Raw design values in the CSS (outside token blocks) | **353** | 0 (DoD 7) |
| Custom properties the CSS reads | 73, of which **5** exist in the console with the same value and **3** exist with a different value | — |
| Distinct type combinations on a page | 17 to **41** (Technology) | 6 tokens, plus weight variants |
| Distinct durations | about **20** literal values | 3 (`--dur-1/2/3`) |
| Breakpoints | 560, 720, 1000 (written as 560/561, 720/721, 1000) | 640, 1024 |
| Control height (`.btn`) | 55 px at every width | 32 px, 44 px on touch |
| Inline `style=""` attributes | **0** | — |
| Status glyph map | Live ●, Stale ◐, Offline ○, Fault ▲ | Live ●, Late ◐, Silent ■, Never heard ○ |

**The raw-value count, by family** (compiled CSS, token blocks excluded):

| Family | Count | Most common |
|---|---|---|
| Spacing (padding, margin, gap, inset) | 143 | 1.1rem ×6, 1.6rem ×4, 0.8rem ×4 |
| Colour (hex, rgb, rgba) | 58 | `#fff` ×7, hero and chat glass rgba |
| Duration (transition, animation) | 31 | 400ms, 0.24s, 120ms, 70ms, 210ms |
| Font weight | 28 | 500 ×22 |
| Font size | 27 | 0.75rem ×4, 0.95rem ×3, 0.94rem ×3 |
| Letter-spacing | 20 | 0.08em ×5, 0.02em ×5 |
| Radius | 19 | 50% ×9, 2px ×4 |
| Breakpoint literals | 14 | 720px ×4 |
| Line-height | 11 | 1.1 ×3, 1.55, 1.6, 1.7 |
| Shadow | 2 | the hero card's drop shadows |
| **Total** | **353** | |

A further 113 raw widths and heights were counted but not scored: most are layout, which the
contract does not tokenise beyond control, row and shell sizes.

**What already conforms**, so the plan leaves it alone:

- Colour hues: status, alert, accent and data colours come from `theme/tokens.py`, the source
  ADR-0019 Decision 4 names. The caution and annotation change of 2026-12-03 reached the site.
- The base focus ring is 2 px `--color-focus` at a 2 px offset (`theme/base.py:77`), as §6.4
  asks.
- No inline styles, a skip link, a 12 px text floor, tabular numbers on stat values and numeric
  table cells, and every animation is behind `prefers-reduced-motion`.
- Step-by-step state of the earlier migration ([design-system-migration.md](design-system-migration.md)):
  steps 0 to 8 all shipped through #191. Two items did not: the `.chip` to
  `.status[data-status]` rename (the About timeline still uses `.chip`, S-37) and image width
  variants. The per-packet QC marks and the ±0.5 °C band no longer apply: the Analytics and
  Fleet pages, and their charts, moved to the console on 2026-10-30. This plan repeats none of
  the shipped steps.

## 2. Conflicts between the console and the older docs

The console wins in every row. Each needs the older doc marked as superseded (PR 2 in the plan).

| ID | Topic | Older doc says | Console says |
|---|---|---|---|
| C-1 | Breakpoints | `sm` 560, `md` 720, `lg` 1000, `xl` 1440 ([design-system.md → Breakpoints](design-system.md#breakpoints-and-containers); migration PR 5) | compact < 640, medium 640–1023, expanded ≥ 1024 (§6.2) |
| C-2 | Durations | `--dur-instant` 100, `--dur-quick` 180, `--dur-base` 280, `--dur-settle` 420 ms; `--ease-settle`, `--ease-standard`, `--ease-exit` ([design-system.md → Motion](design-system.md#durations-and-easing)) | `--dur-1` 80, `--dur-2` 160, `--dur-3` 240 ms; `--ease-out`, `--ease-in` (§6.2, `tokens.json` motion) |
| C-3 | Micro-label | Sans 12 px, 500, caps, 0.14 em; mono with 0.08 em only in the instrument layer ([design-system.md → The micro-label](design-system.md#the-micro-label)) | `--type-label`: mono 12/16, 500, +0.06 em caps (§6.1) |
| C-4 | Status vocabulary and glyphs | Live ●, Stale ◐ (1–2 slots), Offline ○ (3+ slots), Warning/Fault ▲ ([design-system.md → Instrument status](design-system.md#instrument-status)) | Live ●, Late ◐ (one gap), Silent ■ (two gaps), Never heard ○, Disconnected (P2-12; `console/web/src/lib/buoy-status.ts:61-69`) |
| C-5 | Measured values | Mono on all pages (migration PR 8) | `--type-value`: sans 24/32, 700, tabular (§6.1) |
| C-6 | Type scale | Fluid rem `clamp()` steps from 12 to 102 px ([design-system.md → Scale](design-system.md#scale)) | Six fixed px tokens, 12 to 32 px (§6.1) |
| C-7 | Radii | "Surfaces square, controls round": `--radius-none`, `--radius-pill` (migration PR 5) | `--radius-sm` 2, `--radius-md`, `--radius-full` 999 (§6.2) |
| C-8 | Space scale | 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 as `--space-1…10` (`theme/tokens.py:131`) | 2, 4, 8, 12, 16, 20, 24, 32, 40, 48 as `--space-0-5…12` (§6.2) |
| C-9 | Elevation | `--shadow-1`, `--shadow-2` soft drop shadows (`theme/base.py:9-10`) | `--bevel` (keys), `--shadow-1` (hover, cards), `--shadow-pop` (menus) (§6.2, P2-24) |
| C-10 | Day ground | Warm stone canvas `--color-canvas` (design-system.md → Semantic colour) | White `--bg` by day (`scripts/export_console_tokens.py`, decided by David 2026-11-06) |
| C-11 | Selection | Accent fill, on-accent text (`theme/base.py:82`) | `--accent-soft` fill, `--ink` text (P2-15; `console/web/src/styles/base.css`) |

There is also one disagreement *inside* the console contract, logged as Q13: §6.2 gives
`--row` 40 px and `--radius-md` 4 px, but the console ships `--row: 36px` and
`--radius-md: 2px` (`console/web/src/styles/tokens.css:114,119`).

## 3. Findings

Severity follows the console audits: **High** breaks a page or misleads, **Medium** is a visible
departure from the contract, **Low** is polish.

### 3.1 Tokens

| ID | Page or component | What's wrong | Console rule it breaks | Sev | Evidence |
|---|---|---|---|---|---|
| S-01 | All pages | Space tokens share names with the console but not values: site `--space-5` is 24 px, `--space-6` 32 px, `--space-7` 48 px; console `--space-5` is 20 px, `--space-6` 24 px, and there is no `--space-7`. Pasting console CSS into the site, or the reverse, silently shifts every gap. | §6.2 Space; ADR-0019 Decision 2 (one generated source) | High | *Code*: `analytics/telemetry/site/theme/tokens.py:131` vs `scripts/export_console_tokens.py` spacing |
| S-02 | Cards, nav panel, chat | `--shadow-1` exists in both systems with different values: site `0 12px 32px -22px rgba(42,37,32,.18)`, console `0 3px 6px rgba(0,0,0,.14)`. | §6.2 Elevation; P2-24 | Medium | *Code*: `theme/base.py:9` vs `tokens.json` shadow |
| S-03 | All pages | Colour roles use a second vocabulary for the same hexes: `--color-canvas`, `--color-text`, `--color-text-subtle` vs `--bg`, `--ink`, `--ink-muted`; `--status-live/stale/offline/warning` vs `--positive/--caution/--negative`; `--alert-x-fill/-text` vs `--alert-x/--on-alert-x`. | ADR-0019 Decision 4 ("one system, not two") | Medium | *Code*: `theme/tokens.py:30-47` vs `scripts/export_console_tokens.py:colours()` |
| S-04 | Site ↔ console | The day ground differs: the site is warm stone (`--color-canvas`, `p-stone-100`, and `theme-color` `#f5f1ec`); the console is white. Clicking Console jumps from sand to white. | Console `--bg` (C-10); see Q3 | Medium | *Seen*: console `body` `rgb(255,255,255)`. *Code*: `site/layout.py:272` |
| S-05 | All pages | 353 raw design values outside the token blocks (section 1 table). | DoD 7; ADR-0019 Decision 2 (stylelint refuses raw values) | Medium | *Code*: census of `theme.styles()` |
| S-06 | Hero, chat, figure captions | 58 raw colours. The hero re-points tokens with hex literals (`#fbf8f4`, `#101d24`, `#b0dbd7`), the chat panel draws its glass with `rgba(255,255,255,.07–.42)`, and captions use `#f6f2ec`. | DoD 7; P2-13 | Low | *Code*: `theme/hero.py:58-63,81`; `theme/chat.py:73-76` |
| S-07 | All pages | 65 of the 73 custom properties the site reads have no console counterpart: `--text-*` (8), `--track-micro`, `--radius-none/-xs/-pill`, `--dur-quick/-base/-settle`, `--ease-settle/-standard`, `--z-header/-overlay/-skip`, `--nav-h`, `--measure`, `--space-gutter`, `--space-section`, `--border-hairline/-control`, `--bed`, plus the colour names in S-03. | §6.1, §6.2 (the token set); DoD 7 | Medium | *Code*: `var(--…)` list from the census; `theme/base.py:9-29` |
| S-08 | All pages | About 20 distinct durations (60 ms to 1.9 s) and four easings (`ease`, `ease-out`, two `cubic-bezier`s) where the console has three durations and two easings. | §6.2 Motion; P2-28 | Medium | *Code*: `theme/hero.py:10-14`, `theme/navigation.py:44-56`, `theme/base.py:53-54`, `theme/motion.py:41` |
| S-09 | All pages | Breakpoints at 560/561, 720/721 and 1000 px. At 800 px (console "medium") the site shows the full desktop nav; at 640 to 720 px it shows the phone menu. | §6.2 Breakpoints; P2-26 | Medium | *Code*: `theme/navigation.py:35,77`, `theme/content.py:6,29,79-80,148`, `theme/footer.py:8,10,21` |
| S-10 | Buttons, glyphs, figures | 19 raw radii: `50%` ×9, `2px` ×4, `999px` ×2, plus `4px`, `16px`, `22px` and `0 0 10px 0` once each. | §6.2 Radius; P2-23 | Low | *Code*: census; `theme/hero.py:8` |

### 3.2 Typography

| ID | Page or component | What's wrong | Console rule it breaks | Sev | Evidence |
|---|---|---|---|---|---|
| S-11 | All pages | No type tokens: computed size/line-height/weight combinations per page are 21 (Home), 41 (Technology), 17 (Science) and 18 (About). | §6.1; P2-01 | Medium | *Seen*: computed styles at 1440 px |
| S-12 | Body text | Body is 17 px with a 1.7 line-height (28.9 px); captions 15.04/25.57; line-heights are unitless (1.02 to 1.7) and fall off the 4 px grid. | §6.1 `--type-body` 14/20; P2-03 | Medium | *Seen*. *Code*: `theme/base.py:36` |
| S-13 | Headings | Hero 102 px w500, page H1 74 px w500, H2 37 px w500, H3 22 px w500. The console's largest step is 32/40 at 700. | §6.1 `--type-display`, `--type-title`; see Q1 | Medium | *Seen*: Home `h1` 102.4/112.6, Technology `h1` 73.6/75.1 |
| S-14 | Nav, eyebrows, kickers, stat labels, table headers, status | Labels are sans 12 px, 500, caps, at four trackings: 0.14 em (nav, kicker, eyebrow; 16 uses on Home), 0.08 em (status, stat label, `th`), 0.2 em (brand subline) and 0.24 em. | §6.1 `--type-label` (mono, +0.06 em); P2-04; C-3 | Medium | *Seen*: Home `.kicker` 12/20.4 ls 1.68 px. *Code*: `theme/surfaces.py:24,44`, `theme/status.py:6`, `theme/navigation.py:16` |
| S-15 | Home live band, stat tiles | Stat values are JetBrains Mono 24.8 px, 500. | §6.1 `--type-value` (sans 24/32, 700, tabular); C-5 | Low | *Seen*. *Code*: `theme/surfaces.py:22` |
| S-16 | Home live band | Units sit in the value string at full size and ink colour ("26.4 °C"). | §6.1 units at 0.6 em, `--ink-muted`, thin space | Low | *Code*: `site/pages/home.py:146-159` |

### 3.3 Components

| ID | Page or component | Console component | What's wrong | Console rule it breaks | Sev | Evidence |
|---|---|---|---|---|---|---|
| S-17 | Status glyph (`components.status_line`, Home hero strip) | `StatusDot` / `.sc-status` | Different states, words and glyphs. Site: Live ●, Stale ◐, Offline ○ ring (3+ slots missed), Fault ▲. Console: Live ●, Late ◐, Silent ■, Never heard ○ ring. The ring means "a day missed" on the site and "never heard" in the console, so one buoy can read Offline on the site and Silent one click later. | ADR-0019 summary ("one status glyph map"); §6.4 Status; P2-12; C-4 | High | *Code*: `site/components.py:15-21`; `console/web/src/lib/buoy-status.ts:61-69`; `console/web/src/styles/components/overview.css:17-22` |
| S-18 | Status label | `.sc-status` | Status words are mono-like caps at 0.08 em. The console sets them in sentence-case sans. | P2-06; §6.4 Status | Medium | *Code*: `theme/status.py:5-7` |
| S-19 | Buttons (`.btn`) | Key (`.sc-key`) | 55 px tall at every width, 15.2 px text, padding `0.8rem 1.5rem calc(0.8rem + 2px)`. | §6.4 Key (32 px); §6.2 Control (32, 24, 44 on touch); P2-20 | Medium | *Seen*: 223 × 55 at 1440 and 375. *Code*: `theme/hero.py:6-8` |
| S-20 | Buttons | Key | Hover lifts 1 px and adds a drop shadow; press uses a raw 60 ms. | §6.4 Key ("hover is colour only, press is 1 px down"); P2-29 | Medium | *Code*: `theme/hero.py:13-14` |
| S-21 | Feature cards, team cards | Card (§6.2 elevation) | `.card.hoverable` lifts 4 px onto `--shadow-2`; team cards rotate a conic edge on hover. | §6.2 Elevation ("nothing else casts a shadow"); P2-24, P2-29 | Low | *Code*: `theme/surfaces.py:9`; `theme/content.py:160-169` |
| S-22 | Stat plates (`.stat`) | Flat card (P2-25) | Padding `1.1rem 1.25rem` (17.6/20 px), radius 0. | P2-25 (1 px line, 16 px padding, 4 px radius) | Low | *Code*: `theme/surfaces.py:17-18` |
| S-23 | Science tables (`table.data`) | Table (`.sc-table`) | Header is sans caps 0.08 em; cells are 15/25.6 with `0.8rem 1.2rem` padding, giving 78 px rows. Numbers are right-aligned and tabular (conforms). Sticky headers do not apply: both tables are short. | §6.4 Table (40 px rows, `--type-label` headers); §6.1 | Medium | *Seen*: `th` 264 × 46, `tr` 78 px tall. *Code*: `theme/surfaces.py:30-37` |
| S-24 | Chat input (`.chat-input`) | Input (§6.4) | Focus is `outline: none`; only the wrapper's 1 px border changes colour. | §6.4 Focus ("never a background-only focus"); P2-33, P2-34 | Medium | *Code*: `theme/chat.py:82,86` |
| S-25 | Focus ring variants | Focus | The base ring adds `border-radius: 4px`; team cards use `--color-accent` at a 3 px offset instead of `--color-focus` at 2 px. | §6.4 Focus; P2-33 | Low | *Code*: `theme/base.py:77`; `theme/content.py:170` |
| S-26 | Text selection | `::selection` | Accent fill with on-accent text. | P2-15 (`--accent-soft`, `--ink`) | Low | *Code*: `theme/base.py:82` |
| S-27 | All pages | — | No `@media (forced-colors: active)` rules and no `scrollbar-color`. | P2-15, P2-17; DoD 9 | Low | *Code*: census, 0 matches |
| S-28 | `<head>` | — | One raw `theme-color` (`#f5f1ec`) with no dark variant; no `apple-touch-icon`, no manifest. | P2-16 | Low | *Seen*: all four pages. *Code*: `site/layout.py:272` |
| S-29 | Header | Top bar | 68 px on desktop, 56 px on phones (`--nav-h`), against the console's 52 px top bar. | §6.2 Size (`--topbar` 52 in `tokens.json`); §6.3 | Low | *Seen*: 1440 × 68, 375 × 56. *Code*: `theme/base.py:29`, `theme/navigation.py:37` |
| S-37 | About timeline status chips | Status | Phase status ("Completed", "In progress", "Planned") still uses `.chip` and `.chip.info`, the class the migration planned to retire. | [Migration → Classes](design-system-migration.md#classes); §6.4 Status | Low | *Seen*: About. *Code*: `theme/content.py` (chips) |
| S-38 | Brand mark | Wordmark | Wordmark 13.6 px 700 and a 12 px subline at 0.2 em tracking, both raw. | `tokens.json` `--type-wordmark` (700 22/1); DoD 7 | Low | *Code*: `theme/navigation.py:12-14` |

The hero, carousel, feature cards, team cards, slot divider, data-path diagram, CAD drawings,
photo credits, footer and chat widget have no console counterpart. They are listed in Q7, not
scored.

### 3.4 Status and data

| ID | Page or component | What's wrong | Console rule it breaks | Sev | Evidence |
|---|---|---|---|---|---|
| S-35 | Home live band ↔ console Dashboard | The two tell different stories about the same buoy. Home says "Sample data, simulated until the buoy is deployed" and shows four sample tiles. The console, one click away, says "1 buoy silent: SCOUT-01 last heard 21 days ago (Wed 18 Nov 2026)" with 27 of 66 packets received. Under [Standing rule 1](../../CLAUDE.md#standing-rules) this is surfaced, not reconciled: see Q16. | ADR-0019 (one status display); design-system.md voice ("never shows filled ticks without real packets") | Medium | *Seen*: both pages, 2026-12-09. *Code*: `site/pages/home.py:140-163` |
| S-36 | Status colours | The site's Offline (`--status-offline`) and Fault glyphs are not in the CVD check: `test_console_tokens.py` tests the console's three status pairs, and the console has no offline state. | ADR-0019 Decision 3 | Low | *Inferred*: `scripts/export_console_tokens.py` maps only live, stale and warning |

Alert colours conform: the Science table and the console both read `ALERTS` from
`theme/tokens.py`. The slot rule, annotation colour and chart rules have nothing to apply to on
the site since its charts moved to the console.

### 3.5 Layout and page rhythm

| ID | Page or component | What's wrong | Console rule it breaks | Sev | Evidence |
|---|---|---|---|---|---|
| S-30 | Science, bleaching figure | The page scrolls sideways at 375 px (page 977 px wide) and at 800 px (1210 px wide). `.hero-figure` has a fixed height (`clamp(420px,66vh,820px)`) and the figure also carries `.ratio-16-9`, so its width is derived from that height: 953 px at 375, 1173 px at 800. Fine at 1440. | DoD 2 (no horizontal scroll at 320 px) | High | *Seen*: `figure.hero-figure.ratio-16-9` 953 px wide at 375. *Code*: `theme/hero.py:76`, `theme/utilities.py` (`.ratio-16-9`) |
| S-31 | All pages | Content is 1140 px wide (`.wrap`) with a fluid gutter of 24 to 64 px (`--space-gutter`). The contract has 1040 px and 24/16 px gutters. | §6.3 Width and Gutters; see Q9 | Low | *Seen*: `.wrap` max-width 1140, gutter 24 px at 375 and 36.8 px at 800 |
| S-32 | All pages | Sections are 80 to 176 px apart (`--space-section`), where the contract has 32 px between regions and 48 px at the page foot. | §6.3; see Q9 | Low | *Code*: `theme/base.py:27` |

### 3.6 Accessibility and voice

| ID | Page or component | What's wrong | Console rule it breaks | Sev | Evidence |
|---|---|---|---|---|---|
| S-33 | Header, footer, credits, carousel | Targets under 24 × 24 on every page: the header's GitHub, LinkedIn and "Ask about S.C.O.U.T." icons (15 × 15), the footer icons (20 × 20) and the photo-credit links (16 px tall). On a phone, 34 targets on Home are under 44 × 44, including the menu button (30 × 30) and carousel dots (24 × 24). WCAG 2.5.8 may still pass on spacing; the contract does not. | DoD 5 (24 × 24, 44 × 44 on touch); §6.2 `--control-touch` | Medium | *Seen*: 21 to 25 targets under 24 px per page at 1440; 34 under 44 at 375 |

No text contrast failure was found on solid grounds. Copy follows the
[design-system.md voice](design-system.md#voice-and-tone): sentence case, no exclamation marks,
no banned words were seen. The status vocabulary conflict is S-17.

### 3.7 Handoff between the site and the console

| ID | Page or component | What's wrong | Console rule it breaks | Sev | Evidence |
|---|---|---|---|---|---|
| S-34 | `/analytics/`, `/fleet/`, `/fleet/?buoy=N` | The old URLs answer **200** with an unstyled page and a `meta refresh` to the console root. `/fleet/?buoy=1` drops the buoy and lands on the console's Dashboard, not its buoy page. | ADR-0019 Decision 5 (`/fleet/?buoy=N` is the buoy page) | Medium | *Seen*: `fetch('/fleet/?buoy=1')` → 200, `meta refresh … url=https://console.scoutscu.com`. *Code*: `site/build.py:215` |

The handoff otherwise works: the nav's Console link carries an ↗ arrow so it reads as a different
app (`site/layout.py:99-104`). The jump does not yet feel like one product, for four reasons
already scored: the ground changes from stone to white (S-04), the header changes height and
type (S-29, S-14), buttons change shape and size (S-19) and status changes words (S-17). The
console has no way back to the site (Q14).

## 4. Gaps and questions the contract does not answer

Asked on 2026-12-09 and answered by David the same day. Every answer is codified in
[ADR-0020](../decisions/0020-public-site-design-contract.md); the last column names its section.
Two answers were delegated (Q2, Q9) and four needed a check before they could be applied (Q4,
Q13, Q15, Q16); what the check found is in the answer.

**The overall rule (David):** the marketing site may diverge because it is a marketing site, but
the goal is a unified design system, so it stays as close to the console as it can.

| ID | Question | Answer | ADR-0020 |
|---|---|---|---|
| Q1 | Are hero and page titles brand art outside the contract? | Yes. Codified as three fluid brand type tokens | §3 |
| Q2 | Prose size on public pages? | Delegated. `--type-prose` 16/24 for running text and `--type-lead` 18/28 for intros, both fixed; UI text stays `--type-body` 14/20 | §3 |
| Q3 | White or warm stone? | White, the console's `--bg` | §4 |
| Q4 | Should the site get a dark theme? | No: one theme. The night-ground sections are retired; light text on photographs becomes an image treatment | §4 |
| Q5 | Which status states? | The site follows the console. In practice the site shows no status (Q16) | §9 |
| Q6 | Whose thresholds? | The console's (`buoyHealth`). Recorded in `facts.md` because the data-viz doc disagrees | §9 |
| Q7 | Who rules marketing components? | The console does not, but each is built from console primitives and new values become shared tokens. The chat widget **is Fred** | §5 |
| Q8 | May marketing cards float? | Yes, tastefully and where it makes structural sense: self-contained objects picked from a set, or cards over a photograph | §7 |
| Q9 | Page rhythm for editorial pages? | Delegated. 48 → 96 px between sections (fluid), the console's §6.3 rhythm inside a section, 1040 px for text, 1280 px for media | §6 |
| Q10 | Mono or sans labels? | Mono `--type-label` (David leaned mono). The nav uses the console's sans menu style | §5 |
| Q11 | Values in mono or sans? | Sans `--type-value`, as the console | §5 |
| Q12 | Link underline? | Match the console. See the accessibility risk under ADR-0020 Consequences | §5 |
| Q13 | Row and radius values? | The console's shipped tokens. The check confirmed David's memory: the console moved to **one 2 px corner everywhere** on 2026-12-08 (`1c2d7648`), so §6.2's 4 px is out of date | §1 |
| Q14 | Should the console link back to the site? | No | — |
| Q15 | Can the host send a 301? | The check found scoutscu.com is served by GitHub Pages directly (`server: GitHub.com`, Fastly, no Cloudflare proxy header), which cannot. The redirect pages gain a script that keeps the query, with the meta refresh as fallback | §10 |
| Q16 | Real or simulated status on Home? | No real status. The check found the site **does still simulate**: Home shows "Sample data, simulated until the buoy is deployed" with four sample tiles (span 2026-08-14 → 2026-09-12). They are removed | §9 |
| Q17 | DoD 12 comparator? | [Linear](https://linear.app/), [Cursor](https://cursor.com/) and, from 2026-12-10, [SpaceX](https://www.spacex.com/) for photographs, each as a whole page (composition, hierarchy, motion), not as a source of values to copy | §11 |
| Q18 | Is arrival motion allowed? | Yes, on a new `--dur-arrive` (480 ms), never for interaction | §8 |
| Q19 | Fluid or fixed? | Both, by a rule: fluid only for brand headlines and section spacing; everything read or acted on is fixed | §2 |

## 5. Transition plan

Re-cut on 2026-12-09 to the answers above. Principles, from
[design-system-migration.md](design-system-migration.md#principles-for-the-migration):
refactor before redesign; old names alias new ones until the last caller moves; tests first in
`analytics/telemetry/tests/`; measure LCP, CLS, bytes per page and the contrast table before and
after any PR that can move them. Each PR also carries its Knowledge Hub updates (Standing rule 7)
and passes `check_conventions.py`. All PRs use scope `analytics` except PR 2.

| # | Title | Scope | Closes | Tests added first | Risk |
|---|---|---|---|---|---|
| 1 | `test(analytics): pin the site's raw design-value census and performance baseline` | A test that builds `theme.styles()`, counts raw values by family (section 1) and fails if any count rises. Record LCP, CLS, bytes and contrast for the four pages here. No CSS change. | — (enables S-05) | `test_site_design_census.py` | None |
| 2 | `docs(engineering): mark design-system sections superseded by ADR-0019 and ADR-0020` | Banner each design-system.md and data-viz section in C-1 to C-11 with the rule that replaces it; correct §6.2's radius and row to the shipped values. | C-1 to C-11 | — | None |
| 3 | `fix(analytics): stop the Science figure overflowing and keep the buoy in old Fleet links` | Drop the fixed height or the ratio from the Science figure. Redirect pages per ADR-0020 §10. | S-30, S-34 | No element wider than the viewport at 320, 375 and 800 px; each redirect page targets the matching console path and keeps `buoy` | Low |
| 4 | `fix(analytics): stop showing simulated buoy data on the public site` | Remove the Home band's sample tiles and note, the hero status strip and the site's freshness rendering; the band points to the console. | S-35, S-17, S-18, S-36, S-15, S-16 | Home HTML holds no sample values, no "sample data" text and no status glyph | Low. Home loses its only data |
| 5 | `refactor(analytics): give colliding site tokens legacy names without changing output` | Rename site `--space-5…10` and `--shadow-1/-2` so console names are free. Computed styles must not change. | S-01, S-02 (step 1) | Byte-compare computed CSS before and after | Low |
| 6 | `feat(analytics): generate the console and ADR-0020 tokens for the site` | Add ADR-0020 §3's tokens to the shared source and exporter; emit every `tokens.json` name on the site's `:root`; old names alias them where values match. | S-03, S-07 (step 1) | Every `tokens.json` name is declared on the site with the same value; the console's existing tokens are unchanged | Medium: two outputs from one source |
| 7 | `feat(analytics): move the site to the console's white ground and one theme` | Canvas to `--bg`; surfaces, lines and ink to console roles; retire the night ground and `.card-ink`; hero text and scrim on `--on-image` tokens. | S-04, S-06 | Every text pair passes AA on white; no `data-ground` remains | Medium: the most visible change |
| 8 | `refactor(analytics): set site type from the console and brand type tokens` | UI text to the console's six tokens; labels to mono `--type-label`; headlines to the three brand tokens; prose and leads to `--type-prose` and `--type-lead`. | S-11, S-12, S-13, S-14, S-23 (type), S-38 | Font, line-height and tracking counts reach 0; the only `clamp()` in type is in the brand tokens | High: every page changes |
| 9 | `refactor(analytics): lay out site pages on the console scale and rhythm` | Spacing, radii and shadows to tokens; `--space-section` between sections; §6.3 inside; widths; flat plates; floating cards per ADR-0020 §7; table rows. | S-05 (part), S-10, S-21, S-22, S-23 (rows), S-31, S-32 | Spacing, radius and shadow counts reach 0; no hover transform on cards | Medium |
| 10 | `refactor(analytics): move site motion onto the console durations and dur-arrive` | Interaction to `--dur-1/2/3`; arrivals to `--dur-arrive`; button hover colour-only. | S-08, S-20 | Duration census reaches 0; `.btn:hover` has no `transform` | Medium: reveals change feel |
| 11 | `refactor(analytics): use the console's breakpoints and 52 px top bar on the site` | Media queries at 640 and 1024 only; header at `--topbar`; nav in `--type-small-medium`. | S-09, S-29 | Only 640 and 1024 in media queries; header height reads `--topbar` | Medium: nav switches at a new width |
| 12 | `fix(analytics): size site keys, targets and focus to the console's controls` | Keys at `--control`, CTAs at `--control-lg`, 44 on coarse pointers; icon links ≥ 24 × 24; one focus ring; selection; forced colours; scrollbars. | S-19, S-24, S-25, S-26, S-27, S-33 | Target sizes in the built HTML; no `outline: none` without a ring; forced-colors rules present | Low |
| 13 | `feat(analytics): rename the site chat to Fred and align marketing components` | Chat widget named and styled as Fred; About phase chips as console badges; footer, carousel, figures per ADR-0020 §5. | S-37, Q7 | Chat launcher reads "Fred"; no `.chip` class remains | Low |
| 14 | `refactor(analytics): style site links as console links` | Accent links, underline on hover. **Merges only after David rules on the 2.29:1 risk in ADR-0020 Consequences.** | Q12 | Link styles match `.sc-link`; the contrast test reports the in-prose ratio | Medium: possible WCAG 1.4.1 failure |
| 15 | `feat(analytics): add a white theme-color, touch icon and manifest to the site` | Head metadata from tokens, one theme. | S-28 | Head carries the token-derived `theme-color`, the icon and the manifest | Low |
| 16 | `refactor(analytics): delete the site's legacy token names` | Remove every alias once no caller reads it. | S-03, S-07 | No site-only token remains outside ADR-0020 §3; census total 0 | Low, if PRs 5–15 landed |

PRs 3 and 4 are independent and can ship first. PRs 7 to 15 depend on PR 6 but not on each
other, except that PR 8 and PR 9 touch the same selectors and should not run at the same time.

## 6. Definition of done for a site page

Taken from [§6.5](console-design-audit-pass-2-2026-12-03.md#65-definition-of-done-for-any-console-screen),
read through [ADR-0020](../decisions/0020-public-site-design-contract.md). A site page is done
when every applicable point holds.

| # | Console point | Applies to the site? |
|---|---|---|
| 1 | Answers its main question above the fold at 1440 × 900 and 375 × 812 | Yes. The main question is the page's purpose (Home: what is S.C.O.U.T.?) |
| 2 | No horizontal page scroll at 320 px | Yes. Science fails today (S-30) |
| 3 | Every value has a unit, every time a zone, every number is tabular | Yes: the spec block, the timeline, tables |
| 4 | Every empty, loading, error and stale state is designed and has an action | Partly. The site is static and, after PR 4, shows no data. It applies to Fred's error states |
| 5 | Keyboard-reachable, visible ring, ≥ 24 × 24 (44 × 44 on touch) | Yes. Fails today (S-33) |
| 6 | Light and dark pass AA; status colours pass the CVD check | Light only: the site has one theme (Q4). Text on photographs is checked against `--scrim-image`. No status after PR 4 |
| 7 | Only tokens | Yes, including ADR-0020's shared tokens. 353 raw values today |
| 8 | Copy follows audit 2 §5 | Yes, for dates, times and units. Voice also follows design-system.md |
| 9 | `prefers-reduced-motion` and `forced-colors` both work | Yes. Reduced motion passes; forced colours has no rules (S-27) |
| 10 | CLS under 0.05; data requests start in parallel | CLS yes. Parallel data requests do not apply: the site requests no data |
| 11 | A guest sees the same layout as a member | No. The site has no sign-in |
| 12 | Looks intentional next to the reference | Yes: holds up next to [linear.app](https://linear.app/), [cursor.com](https://cursor.com/) and [spacex.com](https://www.spacex.com/) as whole pages, judged in review from screenshots at 1440 and 375 px (Q17, ADR-0020 §11) |

## 7. Measurements during the migration

Recorded by the migration PR (branch `site/console-design-alignment`), one row per step that can
move a number. The census is `analytics/telemetry/tests/test_site_design_census.py`; its ceilings
fall with each step and may never rise.

**How it is measured.**

- *Census.* The test counts every literal value in `theme.styles()` outside `:root{…}` and the
  generated night ground, per family. It counts each length inside `clamp()`, `calc()` and
  shorthands, and each shadow declaration, so it reads higher than section 1's one-off script
  (451 against 353) on the same CSS. The trend is what it gates. Until 2026-12-10 it skipped the
  `font` shorthand, so `font:400 16px/24px …` counted as nothing (CodeRabbit, PR #405); it now
  counts that shorthand's weight, size and line-height, and `font:var(--type-…)` or a keyword
  counts nothing. The site's CSS had no literal shorthand, so no count moved.
- *Page numbers.* The site built from the loopback simulator (1440 records) and served locally,
  read in the desktop app's built-in browser. LCP is the last `largest-contentful-paint` entry;
  the pane did not report one at the 1440 px emulation in most runs (shown as —), and a local
  server makes LCP a relative, not an absolute, measure. CLS is summed over the load and a scroll
  to the foot of the page. Bytes are decoded bytes of the document and every resource loaded by
  the end of that scroll (lazy images included), so they move with what a reader scrolls past.
  *Width* is the document's scroll width: anything over the viewport is a horizontal scroll.

### 7.1 Census by family

| Step | Spacing | Colour | Duration | Weight | Size | Tracking | Radius | Breakpoint | Line-height | Shadow | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Baseline (step 1) | 226 | 58 | 31 | 28 | 33 | 20 | 20 | 14 | 11 | 10 | 451 |
| Step 4 | 219 | 58 | 31 | 28 | 33 | 18 | 20 | 14 | 11 | 10 | 442 |
| Step 6 | 219 | 58 | 31 | 28 | 33 | 18 | 20 | 14 | 11 | 10 | 442 |
| Step 7 | 219 | 28 | 31 | 28 | 33 | 18 | 20 | 14 | 11 | 10 | 412 |
| Step 8 | 219 | 28 | 31 | 2 | 0 | 0 | 20 | 14 | 0 | 10 | 324 |
| Step 9 | 0 | 24 | 31 | 2 | 0 | 0 | 11 | 14 | 0 | 5 | 87 |
| Step 10 | 0 | 23 | 0 | 2 | 0 | 0 | 11 | 14 | 0 | 4 | 54 |
| Step 11 | 0 | 23 | 0 | 2 | 0 | 0 | 11 | 14 | 0 | 4 | 54 |
| Step 12 | 0 | 22 | 0 | 2 | 0 | 0 | 9 | 14 | 0 | 2 | 49 |
| Step 13 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 14 | 0 | 0 | 16 |
| Step 16 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 14 | 0 | 0 | 15 |
| Step 14 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 14 | 0 | 0 | 15 |

### 7.2 Pages

| Step | Page | 1440: LCP / CLS / KB / width | 375: LCP / CLS / KB / width |
|---|---|---|---|
| Baseline | Home | — / 0 / 956 / 1440 | 100 ms / 0 / 181 / 375 |
| Baseline | Technology | — / 0 / 2477 / 1440 | 496 ms / 0 / 159 / 375 |
| Baseline | Science | — / 0 / 263 / 1440 | 472 ms / 0 / 261 / **977** |
| Baseline | About | — / 0 / 95 / 1440 | 464 ms / 0 / 59 / **399** |
| Step 3 | Science, About | width 1440 | width 375 at 375, 320 at 320 (DOI links in the references also ran to 338 px at 320; they now wrap) |
| Step 11 | All four | width fits at 1024 and 1440 | fits at 320, 375, 640 and 800 (the new 640 px nav first ran 29 px wide; GitHub and LinkedIn now join the bar from 1024. Spec rows in narrow columns stack or wrap) |

About at 375 px also scrolls sideways (399 px), which section 3 did not record: the timeline's
four fixed columns (`.spec-row-timeline`). It is added to S-30's fix.

**Final, against `origin/main` built and served in the same session (2026-12-10).** Scrolled
bytes turned out to depend on scroll timing, so the before and after rows below compare bytes
loaded before any scroll, with the page in a visible frame of the stated size. LCP is from a
local server, so only its order of magnitude means anything; it moved by no more than ±100 ms.

| Page | `main` 375: LCP / CLS / KB | Branch 375 | `main` 1440 | Branch 1440 |
|---|---|---|---|---|
| Home | 80 ms / 0 / 259 | 100 ms / 0 / **1149** | 56 ms / 0 / 259 | 68 ms / 0 / **1288** |
| Technology | 484 ms / 0 / 281 | 56 ms / 0 / 280 | 480 ms / 0 / 281 | 556 ms / 0 / 280 |
| Science | 472 ms / 0 / 143 | 580 ms / 0 / **334** | 476 ms / 0 / 143 | 548 ms / 0 / **334** |
| About | 472 ms / 0 / 134 | 540 ms / 0 / 133 | 468 ms / 0 / 170 | 540 ms / 0 / 169 |

Home and Science load more on first paint. The pages are shorter (section spacing 48 to 96 px
instead of 80 to 176, fixed type), so the carousel photographs on Home and the bleaching
photograph on Science now fall inside the browser's lazy-load margin from the first screen.
When a reader reaches the carousel, both builds load the same six of ten photographs. The fix is
the image width variants the earlier migration did not ship
([design-system-migration.md](design-system-migration.md)); this PR does not add new image
assets.

**Home's carousel, deferred after review (David, 2026-12-10; CodeRabbit on PR #405).** The
carousel's photographs now wait for `carousel.js`: each slide's `<picture>` carries its sources
as `data-src` / `data-srcset` and an `IntersectionObserver` loads them once the carousel is
within 300 px of the screen, then only the slides within one track width of the visible ones; a
`<noscript>` copy keeps every photograph for readers without JavaScript, and a browser without
`IntersectionObserver` loads all ten at once. Section spacing is unchanged. Measured on the
built site in the same browser (bytes before any scroll, all resources): Home 173 KB at both
375 and 1440 px, with no carousel photograph; on reaching the carousel the visible slides and
their neighbours load (six of ten at 375 px, as before). If `carousel.js` fails to load while
JavaScript is on, the slides stay blank. Science's bleaching photograph still loads on first
paint; the width variants remain the fix for that and for photograph weight generally. HTML is 1 KB smaller per page; the CSS is 38.1 KB raw and 8.0 KB gzip, from 39.2 KB and
8.8 KB.

### 7.3 Contrast, site text pairs

| Text | Ground | Baseline |
|---|---|---|
| `color-text` | canvas · surface · raised · sunken | 13.73 · 14.46 · 14.81 · 12.33 |
| `color-text-muted` | canvas · surface · raised · sunken | 7.66 · 8.07 · 8.26 · 6.88 |
| `color-text-subtle` | canvas · surface · raised | 5.04 · 5.30 · 5.43 |
| `color-accent` | canvas · surface · accent tint | 6.00 · 6.31 · 5.44 |
| `color-on-accent` | accent · accent hover | 6.47 · 8.73 |
| Link inside prose (accent against text) | — | 2.29 |

After step 7 the site's grounds are the console's (white `--bg` and `--surface`, grey
`--surface-sunken`), and muted text is the console's `--ink-muted`:

| Text | Ground | Step 7 |
|---|---|---|
| `ink` | bg · surface · surface-sunken | 15.13 · 15.13 · 13.38 |
| `ink-muted` | bg · surface · surface-sunken · accent-soft | 5.55 · 5.55 · 4.91 · 4.57 |
| `accent` | bg · surface · accent-soft | 6.61 · 6.61 · 5.44 |
| `on-accent` | accent | 6.47 |
| `on-image` · `on-image-muted` | scrim-image | 18.44 · 11.82 |
| Link inside prose (accent against ink) | — | 2.29 |

### 7.4 The bar: Linear, Cursor and SpaceX, as whole pages (ADR-0020 §11)

Studied at 1440 and 375 px on 2026-12-10 before building, then compared side by side with the
finished pages. What makes the two references feel the way they do:

- **One left edge.** Every headline in a section starts on the same vertical line (Linear: x = 85
  at 1440 for the H1 and every H2). Centring is kept for the hero and the closing call.
- **Few sizes, hierarchy by weight and tone.** Linear uses one H1, one H2 size reused all the way
  down and 15 px body; a muted second sentence carries the subtitle.
- **One even gap.** Sections are separated by the same space (Linear 128 px, Cursor about 64),
  not by rules or boxes.
- **Restraint.** One accent, monochrome grounds, two small keys at most, product imagery doing
  the work.
- **Media wider than text.** Screens and framed panels run wider than the copy column.
- **Quick motion.** Interaction at 100 to 300 ms; arrivals fade, nothing bounces.
- **Phones stack the same composition** on a 16 to 27 px gutter with fixed, smaller headlines.

**Judgement, from the side-by-side sheets in the PR.** The inner pages now hold up next to
both: one left edge from page title to footer, the section rhythm is even, keys and type are
small, and the only colour is the accent. Home's hero stays centred, as Cursor's does. Two
things still separate the site from the references, and neither needs a token: the inner pages
open on text alone (Linear reaches its product within the first screen; the site has
photographs and CAD it could lead with), and the doc sidebar and the hairline under each page
title add chrome the references do not carry. No token change is proposed.

**SpaceX**, added to ADR-0020 §11 by David on 2026-12-10, is the bar for photographs. Its home
page is a run of full-bleed images, each carrying one uppercase headline, a short paragraph and
one outline key on a left edge (x = 100 at 1440). Against it, the site's photographic moments
are the Home hero and the Science figure. The hero matches its full-bleed image, scrim and
restraint (two keys, one line of type), but centres its block where SpaceX sets it left. Moving
the hero's text to the left edge is a composition change inside the existing tokens; it is
proposed to David, not made here.

David's answer (2026-12-10): a left-set hero only works because SpaceX's photograph is black on
the left and carries its subject on the right. None of the site's Ocean Image Bank photographs
had that empty side, so an Unsplash search was scored for one (a dark, quiet half beside the
subject, at least 3840 px wide) and three were previewed as the hero. David chose Sandy
Ravaloniaina's coral. The hero now follows SpaceX in both shapes: **landscape**, the coral fills
the right and the type sits on the water at the left of `--content-wide` (about 80 px from the
edge at 1440, against 200 px on `--content`); **portrait**, the coral fills the top and fades into
the dark ground, and the type sits at the foot of the screen, as SpaceX's phone hero does. The
layout switches on orientation, not width, because an 800 × 1000 window needs the portrait
layout. Text contrast over the real glyph boxes: 11.7:1 at 1440 × 900, 5.7:1 at the worst case
(the eyebrow at 1024 × 768), 11.8:1 on the plain ground in portrait. The hero image went from
117 KB to 27 KB (AVIF).

### 7.5 Choices made while building, for review

Values all come from tokens; these are judgements about which token or which behaviour.

- **Corners are 4 and 6 px, not 2.** The console moved to `--radius-sm` 4 px and `--radius-md`
  6 px on 2026-12-09 (`086e2d66`), after ADR-0020 §1.3 was written. The site reads the tokens,
  so it follows. ADR-0020 carries a dated note.
- **Spec values are tabular sans `--type-body-medium`, not `--type-value`.** Values like
  "1+ year unattended (target)" are mixed text; at 24 px bold they read as readouts.
- **GitHub and LinkedIn join the top bar from 1024 px.** Between 640 and 1023 they pushed the
  bar 29 px past the edge; the footer carries both, and the chat launcher stays.
- **The header launcher reads "Fred" from 1024 px**, the icon alone below.
- **Fred's panel sits in the corner** as one card (the console docks Fred at the right), not
  the centred glass card and pill.
- **On touch, carousel dots share the row at 24 to 44 px wide, 44 px tall**: ten 44 px dots
  do not fit a 375 px phone.
- **The Science sketch's bleaching threshold uses `--annotation`**, the console's dashed violet
  for thresholds (ADR-0019), not the Alert 1 red.
- **`--track-brand-display` and `--track-brand-title`** name ADR-0020 §3's −0.03 and −0.025 em;
  the brand heading's −0.02 em is the console's `--track-tight`.
- **`tokens.css` was not regenerated.** `main`'s copy carries hand edits that `tokens.json`
  does not produce (the charcoal dark theme, `--dur-reveal`); `npm run tokens` would undo them.
  `tokens.json` gained only the ADR-0020 tokens, every existing value unchanged.

### 7.6 Definition of done, per page

Against section 6. ✅ meets, ⚠️ partly, ❌ does not, — does not apply.

| # | Point | Home | Technology | Science | About |
|---|---|---|---|---|---|
| 1 | Answers its question above the fold, 1440 and 375 | ✅ | ✅ | ✅ | ✅ |
| 2 | No horizontal scroll at 320 px | ✅ | ✅ | ✅ | ✅ |
| 3 | Units, zones, tabular numbers | ✅ | ✅ | ✅ | ✅ |
| 4 | Empty, loading, error states | ⚠️ Fred's states are the existing ones, restyled, not redesigned | ⚠️ same | ⚠️ same | ⚠️ same |
| 5 | Keyboard, ring, 24 × 24 (44 on touch) | ✅ | ⚠️ the stability explorer's own controls (tilt slider 16 px, its summary) are outside this PR | ✅ | ✅ |
| 6 | AA on the one theme; text on photographs on `--scrim-image` | ✅ | ✅ | ✅ | ✅ |
| 7 | Only tokens | ⚠️ one weight and the two breakpoints are literals (CSS cannot use a variable in a media query) | ⚠️ same, and the explorer keeps its own `--xp-*` palette | ⚠️ same | ⚠️ same |
| 8 | Copy follows audit 2 §5 | ✅ | ✅ | ✅ | ✅ |
| 9 | Reduced motion and forced colours | ✅ by CSS rule and test; the built-in browser cannot emulate either, so not seen live | same | same | same |
| 10 | CLS under 0.05 | ✅ 0 | ✅ 0 | ✅ 0 | ✅ 0 |
| 11 | Guest sees member's layout | — | — | — | — |
| 12 | Holds up next to the references | ⚠️ see 7.4 | ✅ | ✅ | ✅ |

Plan step 14 was built once David ruled (2026-12-10): links are the console's, accent and
underlined on hover, and a link inside running text keeps its underline at rest, because its
colour alone is 2.29:1 against the text (ADR-0020, Consequences). `test_site_links.py` reports
that ratio, so the rule can be revisited if the accent or ink ever changes.
