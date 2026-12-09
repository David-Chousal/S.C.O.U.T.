# S.C.O.U.T. Console design audit (2026-12-03)

**Scope.** A full aesthetic and usability audit of the live console at <https://console.scoutscu.com>,
judged against the best operational web apps (Linear, Stripe, Vercel, Grafana, Datadog), not
against other student projects. Nothing was changed: no code, commits or PRs.

**Method.**

- Signed in with **Sign in as guest** (name "Design Audit", a placeholder `example.com` address).
  No password was typed and no account was created.
- Walked every page in the desktop app's built-in browser. Claude in Chrome was not connected.
- Light and dark themes. Widths 1440, 1024, 768 and 375 px.
- Keyboard-only passes through menus and dialogs.
- Scripted checks in the page: headings, landmarks, accessible names, target sizes, text contrast
  against the real computed background, the type sizes in use, and horizontal overflow.
- Read `console/web/src` to confirm each cause.
- **Labels used below:** *Seen* means observed in the live app. *Code* means confirmed in source.
  *Inferred* means deduced from code, not seen.
- **Limits:**
  - Guests cannot open the Customize layout editor, write in the report builder, send Fred a
    question, or open hold-to-confirm and destructive dialogs. Those parts were reviewed from code
    and the README.
  - The fleet holds one buoy, silent for 15 days, so multi-buoy states are inferred.
  - Screenshots were taken as evidence during the session. They are described in words here
    rather than committed, to keep this report the only new file.

## 1. Executive summary: the 10 changes with the most impact

| Rank | Change | Why it matters | Severity | Effort |
|---|---|---|---|---|
| 1 | **Stop the phone page from scrolling sideways.** The Fleet status table is 768 px wide inside a 375 px screen, so the whole Dashboard pans horizontally (`scrollWidth` 445 at 375). At 768 and 1024 it is silently clipped, which hides Schedule and Flags. Give it a stacked card layout below 640 px container width and a visible scroll shadow above that. | The phone is where "is every buoy alive?" gets asked. A page that wobbles sideways feels broken. | Critical | M |
| 2 | **Make the Dashboard answer "is anything wrong?" in five seconds.** Today the most important fact (0 of 1 buoys live, silent 15 days) is plain ink at the same weight as "Restarts 0". Add a one-line **status strip** above everything: red/amber/green, with a plain sentence and one action. Colour KPI values by state. | NN/g's glanceable-dashboard guidance. Stripe and Vercel lead with state, not with numbers. | High | M |
| 3 | **Make empty ranges point to the data.** On the default 7 d range the Dashboard is a column of "No readings in this time range" while the last reading is 15 days old. Every empty state should say "Last reading 18 Nov, 21:03 UTC · **Show 30 d**". | NN/g: empty states should communicate status and give a path forward. Today they read like the system is broken. | High | S |
| 4 | **Fix the charts' three geometry bugs.** (a) The time axis runs to *now*, so 27 readings sit in the first 4 % of the plot with 15 days of blank, unexplained space. Shade "no data since…". (b) `niceTicks` gives thirds of the domain (21.27, 21.54), not round numbers. (c) The water-temperature trace is stuck at a 600 px viewBox and letterboxed in a 1144 px bay. | Charts are the product's core. These three make it look amateur at a glance. | High | S–M |
| 5 | **Give each buoy a home page.** Buoy facts are spread across Fleet (status), Readings (values), Settings → Buoys (configuration, MMM) and Dashboard (health, trend). Add `/fleet/?buoy=N`: header with status, latest values, 7-day sparklines, settings and the buoy's audit trail. Make every buoy name a link to it. | Linear, Vercel and Datadog all use an object page. Two of the three users think in buoys, not in tables. | High | L |
| 6 | **Move the audit log out of "Developer".** "What changed this week?" is a core task, and today it hides behind a page named for API tokens. Make it a top-level **Activity** page. Group it by day, filter by buoy and person, use human verbs only (no `report.create`, `invite.email`), and show names, not masked emails. | Information scent (NN/g). A non-software teammate will never look under "Developer". | High | M |
| 7 | **Make view-only mode consistent and kind.** The "View only…" line appears on Dashboard, Reports, Team, Settings and Developer › API tokens. It is missing on Fleet, Stations, the Audit tab and every phone page. Disabled reasons live only in `title` tooltips, which touch and keyboard users cannot reach. The ⋯ menu *hides* admin items instead of disabling them. Use one persistent pill in the top bar ("Guest · view only ⓘ"). Keep controls enabled, and on activation explain what role is needed. | GOV.UK and CMS: disabled controls have poor contrast, cannot be reached by assistive tech, and do not say why. | High | M |
| 8 | **Stop using dashed borders as the "disabled" signal.** Dashed outlines already mean *empty well*, *pending badge*, *secret*, *ghost avatar* and *muted mark* (`feedback.css:24`, `badge-avatar-mark.css:5,9`, `console.css:16`, `connections.css:13`). On a disabled key they look like drop targets. Use reduced-opacity ink on `surface-sunken` with `cursor: not-allowed`, and keep dashed for empty wells only. | One visual signal, one meaning (Carbon, Spectrum). | Medium | S |
| 9 | **Collapse the type scale from 10 sizes to 6, and fix numeric typography.** The Dashboard uses 10, 11, 12, 13, 14, 15, 16, 24, 26 and 28 px. KPI values are 26 px, metric values 24 px, H1 28 px. Relative times are mono 13 muted in one column ("15 d ago") and sans 14 ink in the next ("in 3 h 6 min"). | A tight scale gives the calm density of Linear and Stripe. Mixed fonts in sibling columns read as a bug. | Medium | M |
| 10 | **Responsive navigation and a command palette.** At 768 px the full 240 px menu still takes 31 % of the width. Switch to the icon rail under 1024 px of window width. On phones there is a hamburger *and* a bottom bar, and the bar holds Team (admin-only) but not Reports or Stations. Add **⌘K**, and turn shortcuts on by default: today they are off (`preferences.ts:15`) while keycaps ("E", "⏎") are drawn on buttons that do nothing when pressed. | Material 3 adaptive navigation. Linear's keyboard-first model. Keycaps that lie break trust. | Medium | M |

**What is already good, and should be kept.**

- Text contrast passed 4.5:1 for every visible text node checked, in both themes. The token test
  that enforces it is worth protecting.
- The ⋯ menus have correct `role="menu"`, `aria-haspopup` and focus-into-first-item behaviour, and
  focus returns to the trigger on close.
- Dialogs are `aria-modal` with labels.
- Help is the best page in the app. Its task picker, data-path diagram and "On this page" rail are
  world-class patterns.
- The morning brief is a genuinely useful idea.
- The QC methodology (QARTOD, Theil–Sen, Seasonal Kendall) is more rigorous than most commercial
  dashboards. The problem is presentation, not substance.

## 2. Research principles

The checks below are the yardstick for every finding.

| # | Principle | What it means here | Source |
|---|---|---|---|
| P1 | **State before numbers.** A monitoring surface answers "is anything wrong?" before "what are the values?". It uses colour and shape sparingly, only for what needs attention. | Status strip, KPI colour by state | [NN/g, dashboards (Laubheimer)](https://echai.ventures/startingup/r/dashboards-making-charts-and-graphs-easier-to-understand--r-dashboards-making-charts-and-graphs-easi), [uxcel: dashboard best practices](https://uxcel.com/lessons/dashboard-best-practices-876) |
| P2 | **Empty states communicate status and offer a path.** In data apps, a bare "no items" is often a *misleading* status message. | "Last reading 15 d ago · Show 30 d" | [NN/g: empty states in complex apps](https://nngroup.com/articles/empty-state-interface-design), [NN/g video: 3 guidelines](https://www.nngroup.com/videos/empty-states-in-application-design-guidelines/) |
| P3 | **Numbers right-aligned, tabular figures, headers aligned with data.** Text left. | Every numeric column | [Spectrum: table](https://spectrum.adobe.com/page/table), [Primer: data table](https://primer-docs-preview.github.com/product/components/data-table/guidelines), [Elastic EUI layout](https://eui.elastic.co/docs/components/tables/layout-guidelines/), [NICE: table](https://design-system.nice.org.uk/components/table/) |
| P4 | **Simple chart forms, honest axes.** Line and bar charts are the easiest to read. Ticks fall on round numbers, gaps are shown as gaps, and units sit on the axis. | Plot fixes | [NN/g via uxstudio: dashboard design](https://uxstudioteam.com/ux-blog/dashboard-design), [Carbon data table and charts](https://carbondesignsystem.com/components/data-table/usage/) |
| P5 | **Avoid disabled controls. If you must use one, say why.** Disabled controls have poor contrast, are skipped by assistive tech and give no reason. | Guest mode | [GOV.UK Frontend 4.6.0](https://github.com/alphagov/govuk-frontend/releases/tag/v4.6.0), [CMS design system: button](https://design.cms.gov/components/button), [tempertemper: avoid disabled buttons](https://tempertemper.net/blog/how-to-avoid-disabled-buttons) |
| P6 | **Keyboard-first, with a command menu.** ⌘K runs any command, shows context-relevant commands first, and uses mnemonic single keys. Shortcuts help experts without blocking beginners. | ⌘K, shortcuts on by default | [Linear: command menu](https://linear.app/changelog/2019-12-18-new-command-menu), [Linear: contextual command menu](https://linear.app/changelog/2019-10-07-contextual-command-menu), [Linear: design refresh](https://linear.app/now/behind-the-latest-design-refresh) |
| P7 | **Adaptive navigation by window class.** Compact uses a bottom bar *or* a drawer, medium a rail, expanded a rail or persistent drawer. Never two navigation systems at once. | 768 px rail, phone bar | [Android: build adaptive navigation](https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation), [Android: responsive navigation](https://developer.android.com/develop/ui/views/layout/build-responsive-navigation), [SAP Fiori: navigation rail](https://www.sap.com/design-system/fiori-design-android/v26-1/components/m3-standard-components/navigation-rail/usage) |
| P8 | **Targets at least 24 × 24 CSS px** (WCAG 2.2 SC 2.5.8, AA), or spaced 24 px apart. 44 px is the AAA bar and the right goal for touch. | Resize corners, grips, eye toggle | [W3C Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum), [Deque axe: target-size](https://dequeuniversity.com/rules/axe/4.6/target-size) |
| P9 | **One object, one page.** Operational consoles (Linear issues, Vercel deployments, Datadog hosts) give every first-class object a canonical page. Lists link to it. | Buoy page | [Linear: how we redesigned the UI](https://linear.app/blog/how-we-redesigned-the-linear-ui) |
| P10 | **Progressive disclosure.** Show the summary and put the method one click away. Do not put long methodological prose in the main flow. | Dashboard paragraphs, digests | [NN/g: empty states](https://nngroup.com/articles/empty-state-interface-design) (status and learnability), [Domo: dashboard best practices 2026](https://www.domo.com/learn/article/dashboard-design-examples-best-practices) |

## 3. Cross-cutting findings

### 3.1 Navigation and information architecture

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| N1 | The menu order (Dashboard, Fleet, Stations, Readings, Reports, Team, Settings, Developer, Help) mixes *watch*, *operate* and *admin* in one flat list. | P9, information scent | *Seen*: left menu at 1440 | Group the menu in three labelled sections with 16 px (`--space-4`) between groups. **Monitor:** Dashboard, Fleet, Readings, Activity. **Produce:** Reports. **Manage:** Stations, Team, Settings, Developer. Pin Help to the foot beside the collapse key. | Medium | S |
| N2 | The audit log lives at Developer › Audit log. | P1, P9 | *Seen*: `/developer/?tab=audit` | Promote it to a top-level **Activity** page (see D-A1). | High | M |
| N3 | Buoy configuration sits under Settings with personal preferences (Account, Notifications, This browser). | Mental model: "change *this buoy*" is an operation on the buoy, not a preference | *Seen*: Settings › Buoys | Move buoy settings onto the buoy page (Fleet › buoy › **Settings** tab). Settings keeps only *you* and *this browser*. Keep `/settings/?buoy=N` as a redirect. | High | L |
| N4 | The Developer icon is an "external link" glyph, but the page is internal. | Icon semantics | *Seen*: menu | Use a `code` or `terminal` glyph. | Low | S |
| N5 | After guest sign-in you land on **Fleet**, not Dashboard. | First run | *Seen*: post-login URL `/fleet/` | Land everyone on Dashboard, which carries the brief and the status. | Medium | S |
| N6 | No breadcrumbs or object titles inside tab pages. `?tab=` and `?buoy=` change the content, but `document.title` stays "Settings · S.C.O.U.T. Console". | Orientation, history | *Seen* | Set the title to "SCOUT-01 · Settings · S.C.O.U.T." and so on, so browser history and tabs are legible. | Low | S |

### 3.2 Layout system

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| L1 | Pages with one short table (Fleet, Stations, Team, Developer) leave 70–80 % of a 1440 px screen blank. Content has no max width, so a 6-column table stretches across 1144 px. | Line length, density vs clarity | *Seen*: Fleet at 1440 (one row, columns spread over 1144 px) | Cap list pages at `max-width: 1040px` (12 columns × ~72 px + gutters) and left-align to the menu. Keep the Dashboard and Reports full-bleed. | Medium | S |
| L2 | Table columns are sized by content, so the same "Last heard / Status" pair lands at different x-positions on Fleet, Stations and the Dashboard. The Dashboard health table's columns also *move* when the range changes (Last heard shifted about 100 px between 7 d and All). | Consistency, layout stability | *Seen* | Use `table-layout: fixed` with shared column-width tokens: name 28 %, status 120 px, last heard 120 px, numeric 96 px, actions 56 px. | Medium | S |
| L3 | Header cells are padded `0 12px 8px`, body cells `10px 12px`, the actions cell `10px 16px 10px 12px`. Rows are 46 px on Fleet. | Rhythm on the 4 px grid | *Code*: `data-table.css:4`. *Seen*: computed padding | Body cells `12px 12px` (`--space-3`), a 44 px row minimum, so touch targets meet P8 too. The actions cell matches the others. | Low | S |
| L4 | No `--space-5` (20 px) and no `--space-12` (48 px). Bays are separated by ad-hoc margins: the Dashboard has about 40 px between the brief and Time range, but about 24 px between bays. | Spacing rhythm | *Code*: `tokens.css` space scale 4/8/12/16/24/32 | Add `--space-12: 48px` for section breaks. Use `--space-8` (32 px) between bays and `--space-12` only between page-level regions (brief, controls, board). | Low | S |

### 3.3 Typography

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| T1 | Ten font sizes on one page (10/11/12/13/14/15/16/24/26/28). The KPI value (26 px), metric value (24 px), H1 (28 px) and bay title (15 px) are all near-misses. | Scale discipline | *Seen*: computed-font census on Dashboard | Use six steps. **12** mono caps labels. **13** secondary text. **14** body and table. **16** bay titles, 600 weight. **24** values (KPI *and* metric). **32** H1, 700. Drop 10, 11, 15, 26 and 28. | Medium | M |
| T2 | Mono 11 px uppercase with 0.06 em tracking is used 42 times on the Dashboard (table headers, tags, labels). It is below a comfortable reading size for non-specialists. | Legibility | *Code*: `data-table.css:4`. *Seen* | Use 12 px/16 px for headers and tags. Keep caps and tracking. | Medium | S |
| T3 | Sibling time columns use different faces: "15 d ago" mono 13 muted, "in 3 h 6 min" sans 14 ink. | Consistency | *Seen*: Fleet computed styles | Relative time is sans 14 ink with `tabular-nums`. The absolute time sits under it as mono 12 `--ink-muted`. Apply this to every "last heard" and "next" cell. | Medium | S |
| T4 | `tabular-nums` is set on KPI and metric values but not on `.sc-table` body cells, which are sans 14. Values like 21.06 and 21.13 jitter. | P3 | *Code*: `data-table.css:3` (no `font-variant-numeric`). `base.css:11` has `.sc-num` but it is not applied to table numbers | Add `font-variant-numeric: tabular-nums` to `.sc-table`, and right-align numeric `th`/`td` through a `data-type="number"` attribute. | Medium | S |
| T5 | Units are styled inconsistently: "21.06 °C" with a small unit on Readings, "4.05 V" with a full-size unit on the Dashboard KPI, "Water temperature °C" in the tile title. | Hierarchy | *Seen* | Value at its full size, unit at 0.6 em in `--ink-muted` with a 2 px gap. Always attach the unit to the value, never to the title. | Low | S |

### 3.4 Colour and theming

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| C1 | Bad states are not coloured where they matter most. "0 of 1" buoys live and "56 %" packets are plain ink. Only the small status dot carries colour. | P1 | *Seen*: Fleet status | KPI value colour follows its state: `--failed` when any buoy is silent, `--caution` when late or packets are under 80 %. Add a 3 px left rule in the same token on the KPI cell. | High | S |
| C2 | The signal-bar meter means *freshness* on Fleet and Stations, and *settings are default* on Settings › Buoys ("▂▄▆ DEFAULT"). | One icon, one meaning | *Seen* | Settings state uses a text badge ("Default", "Pending", "Confirmed", "Rejected") with the existing badge tones. The meter stays for freshness only. | Medium | S |
| C3 | Dashed borders mean six different things, including *disabled*. | See Executive #8 | *Code*: list above | Disabled is `opacity: .55` on content, `--surface-sunken` fill, solid `--line` border. Dashed is reserved for empty wells and drop targets. | Medium | S |
| C4 | Dark theme parity is good (every text node passed AA). In dark mode the Silent dot turns salmon (`#e0907a`-ish), close to the amber "suspect" ring. On the Dashboard legend they sit side by side. | Colour-blind safety | *Seen*: dark Dashboard legend | Always pair the colour with a shape: failed is a filled ●, suspect a hollow ○, silent a filled ■. Check with the dataviz validator the README cites. | Low | S |
| C5 | CRW alert colours exist (ADR-0017), but with no MMM set the heat-stress KPI is a bare "—". | P2 | *Seen* | Show "Not set up" in `--ink-muted` with a link. A dash reads as "zero". | Low | S |

### 3.5 Components

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| K1 | Segmented controls differ: Dashboard range 24 h/7 d/30 d/90 d/1 y/All, Reports 24 h/7 d/30 d/Custom. "Match system" wraps to two lines in the account menu. | Consistency | *Seen* | One `RangePicker` everywhere: 24 h · 7 d · 30 d · 90 d · All · Custom… Give segments `min-width: 56px` and `white-space: nowrap`. Rename "Match system" to "Auto". | Medium | S |
| K2 | The time range is a `role="group"` of buttons with `aria-pressed`. That is acceptable, but arrow keys do not move between options. | Keyboard | *Seen*: DOM | Use `role="radiogroup"` with roving tabindex and arrow keys, as Carbon's content switcher does. | Low | S |
| K3 | A tab bar with one tab ("OVERVIEW") whenever no views are saved. | Noise | *Seen*: Dashboard | Hide the tab strip until there are two views. Put "Customize" to the right of the Time range row. | Low | S |
| K4 | The ⋯ menu for guests holds a single item ("Info"). | Wasted click | *Seen*: Stations | When a menu would have one item, render the item as the row's action (an "Info" text key). Better still, make the whole row open the object page (N3, D-F1). | Low | S |
| K5 | "No changes", "Undo", "Hold to restore defaults" are three equal-width dashed keys. The save button's label is its *state*. | Affordance | *Seen*: Settings › Buoys | Use one primary **Save changes** button, disabled only while saving. Show the dirty count beside it ("2 unsaved"). Make Undo a text key. Put Hold to restore defaults on the far right in the danger style. | Medium | S |
| K6 | The curl block on Developer has no Copy button. | Delight | *Seen* | Add a 28 px copy key at the top right with a "Copied" toast. | Low | S |

### 3.6 Accessibility (WCAG 2.2 AA)

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| A1 | Tile resize corners are 14 × 14 px. Tile grips are 44 × 18. The password eye is 20 × 20. | SC 2.5.8 (P8) | *Seen*: measured targets | Hit area at least 24 × 24 (pad with a transparent `::before`). Hide resize corners under 640 px, where they do nothing useful. | Medium | S |
| A2 | No skip link. The menu has 9 items plus the account and Fred before `main`. | SC 2.4.1 | *Seen*: no `a[href="#main"]` | Add "Skip to content" as the first focusable element, visible on focus. | Medium | S |
| A3 | Sign-in page: no landmarks (`main` is missing). The H1 is the marketing slogan, while "Sign in" is an H2. | SC 1.3.1, 2.4.6 | *Seen* | Wrap the form in `<main>`, make "Sign in" the H1, and turn the slogan into a `<p>` in an `aside`. | Low | S |
| A4 | The submit button's accessible name is "Sign in ⏎", because `<kbd>⏎</kbd>` is read out. | Noise for screen readers | *Code*: `login-form.tsx:55` | Add `aria-hidden="true"` to decorative `<kbd>` keycaps app-wide. | Low | S |
| A5 | Disabled reasons live only in `title` (for example "Adding a buoy needs the admin role"). Disabled buttons cannot take focus, so keyboard and touch users never see the reason. | P5, SC 4.1.2 | *Seen*: Fleet `Add buoy` | Use `aria-disabled="true"` (still focusable) plus a tooltip on focus, or an inline role note. | Medium | M |
| A6 | Sparklines are `tabIndex={0}` with arrow-key reading. That is good, but four focus stops per tile, one per sparkline, make the Dashboard's tab order long. | SC 2.4.3 | *Code*: `sparkline.tsx:71` | Make the tile one stop (its title link) and let the analysis dialog hold the keyboard data reading. Keep "Show as a table" as the accessible alternative. | Low | M |
| A7 | Fred's panel is `<aside role="dialog">` but non-modal, and it squeezes the page. A dialog role on a docked side panel misleads screen-reader users about focus containment. | ARIA semantics | *Code*: `fred-panel.tsx:182` | Use `<aside aria-label="Ask Fred">` (complementary). Keep the `aria-live="polite"` answer region (`fred-panel.tsx:83`). Move focus into the input on open (already done). | Low | S |
| A8 | Zoom to 200 % was not tested end to end in this session. It is effectively the same as the 768 px results (menu not collapsing, tables clipping), so the same fixes apply. | SC 1.4.10 | *Inferred* | Fixing N/R items covers reflow. Verify after the fix. | Medium | — |

### 3.7 Responsive and mobile

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| R1 | Horizontal page scroll at 375 px. | SC 1.4.10, P7 | *Seen*: `scrollWidth` 445, `.sc-health-table` 768 px | Below 640 px container width, render each health row as a card: name and status on line 1, "last heard · packets" on line 2, and flags as chips. | Critical | M |
| R2 | At 768 and 1024 px the health table is clipped by its wrapper with no visible scroll cue. Schedule and Flags vanish. | Discoverability | *Seen*: table right edge at 1102 px in a 1024 px window | Add left and right scroll-shadow gradients (16 px, `--bg` to transparent) on overflow, and make Flags the second-to-last column so it survives. | High | S |
| R3 | The full 240 px menu stays at 768 px. | P7 | *Seen* | Auto-collapse to the 56 px rail under 1024 px of window width, unless the person has pinned it open. | Medium | S |
| R4 | Two navigation systems on phones (hamburger and bottom bar). The bar holds Dashboard, Fleet, Readings, Team and Settings, so Team (admin) is in and Reports and Stations are out. | P7 | *Seen*: Fleet at 375 | Bottom bar only: Dashboard · Fleet · Readings · Reports · More. "More" opens a sheet with the rest. Remove the hamburger. | Medium | S |
| R5 | On the phone the view-only note disappears and the first KPI sits at y = 613 px, below the brief and the range row. "Is every buoy alive?" needs a scroll. | P1 | *Seen* | On phones, put the status strip (D-D1) first and collapse the brief to one line with "Read more". | High | S |
| R6 | The phone Fleet table shows Buoy, Status and ⋯ only. "Silent" without "15 d ago" loses the one number that matters. | P1 | *Seen* | Status cell becomes "Silent · 15 d". | Medium | S |

### 3.8 Design-system health

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| S1 | 117 duplicate files named `* 2.tsx` / `* 2.ts` and folders `app 2`, `components 2`, `lib 2`, `styles 2` sit under `console/`. They are Finder copies, not tracked by git, but present on disk. | Someone will edit the wrong file, and search results double | *Seen*: `find console -name '* 2*'` gives 117 | Delete them locally (they are untracked). Add `* 2.*` to `.gitignore` as a guard. | Medium | S |
| S2 | `niceTicks` is documented as "four round-number ticks" but returns equal thirds of the domain. | Correctness of a shared primitive | *Code*: `plot.tsx:22-26` | Implement Heckbert nice numbers (1, 2, 2.5, 5 × 10ⁿ) and allow 3–6 ticks. The trace bay's own `ticks()` should call the same function. | High | S |
| S3 | Two chart wrappers (`plot.tsx`, `trace-bay.tsx`) each re-implement the ResizeObserver and padding. | Duplication | *Code*: `plot.tsx:49-57`, `trace-bay.tsx:51-60` | Extract a `useElementWidth()` hook and have the trace bay use `<Plot>`. | Medium | M |

## 4. Page-by-page findings

### 4.1 Dashboard

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| D1 | No single statement of fleet health. Six equal KPIs lead, and the worst one is not emphasised. | P1 | *Seen* | Add a status strip (see section 6.1): "**1 buoy silent** · SCOUT-01 last heard 15 d ago (18 Nov 21:03 UTC) · Open buoy →", tinted `--failed` at 8 % with a 3 px left rule. Green "All 3 buoys live · next packet 08:10 UTC" when healthy. | High | M |
| D2 | The default 7 d range is empty when the fleet is quiet. Four bays say "No readings in this time range". | P2 | *Seen*: 7 d view | Each empty bay reads: "No readings in the last 7 days. Last reading 18 Nov, 21:03 UTC." with a **Show 30 d** key. Better still, default the range to *since the last reading* when the last 7 d are empty, and say so in the range caption. | High | S |
| D3 | Time-series x-domain runs to now. On "All", 27 readings over 7 hours occupy the leftmost 4 %, followed by 15 days of unlabelled blank. | P4 | *Seen*: water-temperature trace and tiles on "All" | Draw a hatched "No data since 18 Nov" band (`--surface-sunken` with a 45° hairline pattern) from the last reading to now, labelled at its left edge. Sparklines should end at the last point and show "15 d gap →" text. | High | S |
| D4 | Y ticks 21.00 / 21.27 / 21.54 / 21.81. | P4, S2 | *Seen*. *Code*: `plot.tsx:23` | Round ticks: 21.0 / 21.2 / 21.4 / 21.6 / 21.8. Put the unit in the top tick ("21.8 °C") or in an axis title. | High | S |
| D5 | The water-temperature trace renders at a 600 px viewBox inside a 1144 px bay, centred with about 270 px dead space each side. | Layout | *Seen*: `viewBox="0 0 600 220"` at 1144 px CSS width. *Inferred* cause: `trace-bay.tsx:54-60` attaches the ResizeObserver in a `[]`-deps effect. On first render the bay showed its empty state (7 d), so `box.current` was null and the observer never attached | Attach the observer with a callback ref, or depend on the element, so it binds whenever the plot mounts. Also set `preserveAspectRatio="none"` only for sparklines; full charts should size by width. | High | S |
| D6 | X-tick labels are "11-18", "11-22" (MM-DD) at quarter points of the span, not at midnights. | P4, international readers | *Code*: `plot.tsx:31-39` | Label "18 Nov" at UTC midnights, and "Nov" / "Dec" for spans over 60 days. Use the same format as the rest of the app ("Wed 18 Nov"). | Medium | S |
| D7 | Firmware shows as "**vv0.1.0**". | Bug | *Seen*. *Code*: `health-bay.tsx:136` prefixes `v` to a value that already starts with `v` | Strip a leading `v` before prefixing. | Medium | S |
| D8 | Methodology prose in the main flow: "Shaded band: the range's middle 50 % (IQR)…", plus a 60-word run-on list of 12 columns with no data in range. | P10 | *Seen* | Replace the run-on with a single line, "12 measures have no data in this range · Show which", as a disclosure. Move the legend into a small inline key with real swatches (band, ○ suspect, ● failed) aligned right of the bay title. | Medium | S |
| D9 | Metric tile copy: "no reading 24 h ago" sits where a delta usually goes, and "→ No clear trend" uses an arrow that implies direction. | Copy | *Seen* | Delta slot: "Δ 24 h: n/a". Trend: "Trend: none (p = 1.00)" with a flat-line glyph; reserve ↗ ↘ for significant trends. | Low | S |
| D10 | The "Latest readings · SCOUT-01" bay shows turbidity "—", while the Turbidity tile above shows 1.711 V. | Contradiction | *Seen* | Same column, same value. Show "1.711 V (uncalibrated)" in both, or hide the FAU column with a footnote until calibrated. | Medium | S |
| D11 | Analysis dialog (metric name): the stats table wraps "21.69 to 21.72" and "SCOUT-01" onto three lines inside a 980 px dialog. The daily-cycle line joins the 07:00 and 21:00 hourly means across 14 empty hours. URL does not change. | P4, deep links | *Seen* | Widen to `min(1200px, 100vw - 64px)`. Use `white-space: nowrap` on numeric cells and render IQR as "21.69–21.72". Draw the daily cycle as dots plus a median tick per hour, with no connecting line across hours with no data. Push `?metric=water_temp` so an analysis can be linked to an advisor. | Medium | M |
| D12 | "Restarts · all history: 1 — Uptime that went back to zero". | Copy for non-specialists | *Seen* | "1 restart · SCOUT-01 rebooted on 18 Nov". | Low | S |
| D13 | Customize shows an "E" keycap, but E does nothing because shortcuts are off by default. For guests the button is disabled with no tooltip. | P6, P5 | *Seen*. *Code*: `preferences.ts:15` | Turn shortcuts on by default (ignoring keys typed in inputs), or hide keycaps when shortcuts are off. For guests show "Customize (members)". | Medium | S |
| D14 | Every page navigation flashes "CHECKING YOUR SESSION…" with an empty shell, because the static export reloads and the session is fetched each time. | Perceived speed | *Seen*: Dashboard first paint | Cache the session in `sessionStorage` for optimistic render, revalidate in the background, and show skeleton bays (12 px grey bars at the real positions) instead of a mono status line. | Medium | M |

**Customize layout editor** (guest cannot open it; reviewed from the README and code, *Inferred*).
The editor is ambitious and keyboard-complete: grip plus Space and arrows, ghost and placeholder
drop, snap widths. Risks:

- **Two modes (Layout view and Content)** are a concept the mechanical and hardware leads have to
  learn. Linear and Notion manage with one: drag the real thing.
- **Minimum-height drag in 20 px steps** is a power-user knob few will use.

**Recommendation:** default to Content mode with real bays, and keep the sketch view behind a
"Zoom out" key. Drop the minimum-height handle until someone asks for it. Severity Low, effort M.

### 4.2 Fleet

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| F1 | A silent buoy shows "Next transmission: in 3 h 6 min · 08:10 UTC". | False precision; contradicts Status | *Seen* | When Silent or Not heard, show "Expected 08:10 UTC (unconfirmed)" in `--ink-muted`, or "—". | Medium | S |
| F2 | The buoy name is not a link. The row only offers ⋯ › Buoy info and ⋯ › Settings. | P9 | *Seen* | The whole row is a link to the buoy page (hover `--surface-sunken`). ⋯ keeps admin actions only. | High | M (with D-F1) |
| F3 | The view-only note is missing on this page (present on five others). | P5 | *Seen*. *Code*: no `ViewOnlyNote` in `components/fleet` | Covered by Executive #7. | Medium | S |
| F4 | No battery, last value or packet-completeness column, although `/api/fleet` returns battery estimates. | "Is every buoy alive?" needs power too | *Seen*. README | Add **Battery** (right-aligned, tabular, "4.05 V · ~41 d") and **Packets 7 d** ("27/48") columns. Right-align both, mono 13. | Medium | S |
| F5 | "1 BUOY" counter in mono caps beside the Add buoy key. | Noise | *Seen* | Put the count in the bay title: "Buoys (1)". | Low | S |

### 4.3 Stations

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| ST1 | "1 ACTIVE TOKEN" beside a station marked SILENT. | Mixed vocabulary (token vs station) | *Seen* | "1 station · 1 silent". Token state belongs in Info. | Low | S |
| ST2 | The Info dialog has no status at the top, while "Token: Active" leads and might be read as "station healthy". | P1 | *Seen* | Lead with the status meter and "Silent · last check-in 15 d ago". Token comes second. | Low | S |
| ST3 | The Station column is about 700 px wide for an 11-character name. | L2 | *Seen* | Shared column widths (L2). Add a **Buoys heard (24 h)** column, which is the most useful fact in Info. | Low | S |

### 4.4 Readings

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| RD1 | Fixed "last 50" with no time range, no paging, no export, no chart and no QC marks. Flags show "—" while the Dashboard lists "Housing humidity high +2" and 7 suspect values. | Duplication with weaker data | *Seen* | Make Readings the raw-data explorer. Use the shared range picker, keyset paging ("Older →"), per-cell QC marks (○/● with the test on hover) and a **Download CSV** key (members) linking to Reports. | Medium | M |
| RD2 | The buoy picker is a single pressed chip, even with one buoy. | Noise | *Seen* | Hide it with one buoy. With several, use a select in the page header. | Low | S |
| RD3 | "Latest reading · Taken 15 d ago" shows no stale state. | P1 | *Seen* | Tint the "Taken" text `--caution` past 2 transmit slots and `--failed` past 26 h, matching the Fleet status rules. | Low | S |
| RD4 | Timestamps "2026-11-18 21:03 UTC" repeat "UTC" on every row. | Density | *Seen* | Put "UTC" once in the column header ("Taken (UTC)"), as the Dashboard already does. | Low | S |

### 4.5 Reports (report builder)

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| RP1 | The toolbar wraps onto two rows at 1440 px. Range, zone and page size sit on row 1, and undo, redo, CSV, Print and Download PDF on row 2. | Hierarchy | *Seen* | Row 1 only: title on the left; buoys · range · zone · paper as a compact "Report settings" group; Print and **Download PDF** (primary) on the right. Move undo and redo into the canvas corner as icon keys. | Medium | M |
| RP2 | "Fit width" shows the page at 528 px in a 576 px column, so the text in the preview is about 6 px tall, and "Page 1 of 1" is 7.8 px. Three panels (240 + 576 + 280) compete. | Legibility | *Seen*: measured | Collapse the left panel to an icon tab strip (Templates, Blocks, Outline) when the inspector is open, so the canvas gets at least 760 px. Fit width should actually fill the column. | Medium | M |
| RP3 | A new report with no data renders "SCOUT-01 / No readings in this range" twice. | P2 | *Seen* | Same rule as D2: "No readings 27 Nov–4 Dec. Last reading 18 Nov. **Use 30 d**". | Medium | S |
| RP4 | Range presets differ from the Dashboard's. | K1 | *Seen* | Shared picker. | Low | S |
| RP5 | Templates are a vertical list with "Use" keys. "Use" asks first if there are unsaved changes (*Code*). | Delight | *Seen* | Show 120 × 156 px page thumbnails in a 2-column grid. Templates are visual; thumbnails make "Reef heat stress brief" vs "One-page status" obvious at a glance. | Low | M |

### 4.6 Team

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| TM1 | No "last active" or discipline column. | Useful context for advisors | *Seen* | Add **Last active** ("2 d ago"). | Low | S |
| TM2 | "David" has a one-letter avatar "D" while others have two. | Polish | *Seen* | Fall back to the first two letters of the name. | Low | S |
| TM3 | The role dropdown is disabled with dashed styling for guests (C3). | P5 | *Seen* | Read-only text "Admin" for viewers. A dropdown that cannot open is a false affordance. | Low | S |

### 4.7 Settings

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| SE1 | Field labels without units: "Conserve below 3200", "Critical below 3100", "Housing humidity alert 70". Elsewhere battery is in **V** (4.05 V). | Units, error-prone | *Seen* | Inline unit suffixes inside the input ("3200 mV", "70 %RH"), with a helper line "= 3.20 V". Better, edit in volts to match the rest of the app. | High | S |
| SE2 | "Nothing requested; the buoy runs its firmware defaults. Wanted digest e674 · buoy reports e674." | Jargon for non-software users | *Seen* | Show "**In sync** · the buoy confirmed these settings on 18 Nov". Put the digests behind an ⓘ for engineers. | Medium | S |
| SE3 | Disabled latitude and longitude show placeholder-styled italic grey ("21.46", "-157.79"). It is unclear whether these are stored values or hints. | Clarity | *Seen* | Stored values in normal ink. Placeholders say "e.g. 21.46". | Low | S |
| SE4 | Buttons "No changes / Undo / Hold to restore defaults" (K5). | — | *Seen* | See K5. | Medium | S |
| SE5 | Changing transmits per day shows battery life before and after (*Code*, README). Excellent, but only in a confirmation step. | Delight | README | Show the estimate live under the field as the value changes ("≈ 41 d → 28 d"). | Low | S |
| SE6 | Each setting's description appears "on hover after a short delay" (README). Hover does not exist on touch, and descriptions are needed most by the non-software users. | Discoverability | README | Show descriptions as 13 px helper text under each field by default, with a "Compact" toggle for experts. | Medium | S |

### 4.8 Developer (API tokens and Audit log)

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| DV1 | Audit actions mix raw keys and sentences: `report.create`, `invite.email`, next to "Renamed buoy" and "Signed in as guest". | Consistency | *Seen* | Map every key to a past-tense phrase ("Made a CSV report", "Emailed an invite"). | Medium | S |
| DV2 | "Who" shows masked emails (`d•••@icloud.com`) while Team shows names. Guest sign-ins (including this audit's) fill the log. | Readability | *Seen* | Show the person's name, with the email on hover for members. Put a "Hide sign-ins" filter on by default. | Medium | S |
| DV3 | 200 rows, no grouping and no filters. | "What changed this week?" | *Seen* | Group by day ("Today", "Yesterday", "Wed 19 Nov") and filter by buoy, person and type (see section 6.3). | High | M |
| DV4 | The Change column "Name: SCOUT-01 → Bench Test" is mono 11 muted. It is the most important cell. | Hierarchy | *Seen* | Sans 14 ink: the old value struck through in `--ink-muted`, then →, then the new value. | Low | S |

### 4.9 Help

The strongest page.

- **Keep:** the task picker with role tags, the diagram, the "On this page" rail.
- **Fix (Low/S):** the role tags (ADMIN, MEMBER, ANYONE) are right-aligned mono caps and read as
  metadata. Prefix them as "Needs admin" so non-members know at a glance.
- **Fix (Low/S):** the diagram's "Console · You are here" box is the only saturated block on the
  page and pulls the eye from the explanation. Use `--accent` at 12 % instead.

### 4.10 Fred panel

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| FR1 | The "Ask Fred" key does not change appearance while the panel is open (`aria-expanded` is correct). | State feedback | *Seen*: background stays white | Pressed style (`--surface-sunken` and an `--accent` text colour) while open. | Low | S |
| FR2 | The three suggested prompts are generic. | Delight | *Seen* | Generate the prompts from the morning-brief facts: "Why is SCOUT-01 silent?" and "When did shore-1-bench last check in?". | Low | M |
| FR3 | "New conversation" is dashed and disabled when empty (C3). | — | *Seen* | Hide it until there is a conversation. | Low | S |
| FR4 | Role semantics (A7). | — | *Code* | See A7. | Low | S |

### 4.11 Account menu

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| AM1 | "Match system" wraps in the segmented control. | K1 | *Seen* | Use "Auto". Give the menu `min-width: 280px`. | Low | S |
| AM2 | "GUEST · VIEW ONLY" sits only in this menu on phones. | P5 | *Seen* | Covered by Executive #7. | Medium | S |

### 4.12 Sign in, invite, reset

| ID | What's wrong | Why | Evidence | Recommendation | Sev | Eff |
|---|---|---|---|---|---|---|
| AU1 | GitHub and Google buttons do not appear, although the README lists them. | Onboarding | *Seen*: email and password only. *Inferred*: providers not configured, so `ProviderLinks` renders nothing | If they are intentionally off, update the README. If not, configure them; OAuth is the easiest path for advisors. | Medium | S |
| AU2 | On wide screens the form sits in a 400 px right panel, vertically centred low, and the guest form opens *below* the fold of that panel. | Layout | *Seen* at 1440 | Top-align the form at 20 vh. Open the guest form in place of the password form with a "Back" link, rather than stacking both. | Low | S |
| AU3 | The decorative bar pattern at the bottom left reads as a loading indicator. | Ambiguity | *Seen* | Remove it, or animate it once and stop. | Low | S |
| AU4 | Landmarks and H1 (A3), kbd name (A4). | — | — | See A3, A4. | Low | S |

## 5. Quick wins (each under an hour)

1. Strip the double "v" in the firmware label (`health-bay.tsx:136`). (D7)
2. Fix `niceTicks` to real nice numbers, and add units to the top y tick. (D4, S2)
3. Bind the trace bay's ResizeObserver with a callback ref. (D5)
4. Add `tabular-nums` to `.sc-table` and right-align numeric columns. (T4)
5. Add the "Last reading … · Show 30 d" empty state. (D2, RP3)
6. Colour KPI values by state, and use the status strip text where present. (C1)
7. Add `aria-hidden` to decorative `<kbd>`, a skip link, and `<main>` plus H1 on sign-in. (A2–A4)
8. Hide keycaps when shortcuts are off, or turn shortcuts on by default. (D13)
9. Show "Expected 08:10 (unconfirmed)" for silent buoys. (F1)
10. Add units to Settings fields, and replace the digest line with "In sync". (SE1, SE2)
11. Put the view-only note on Fleet, Stations and Audit, and make it a top-bar pill. (Executive #7, first step)
12. Map raw audit keys to sentences. (DV1)
13. Delete the 117 `* 2.*` Finder duplicates and ignore the pattern. (S1)
14. Auto-collapse the menu to the rail under 1024 px. (R3)
15. Add a scroll shadow to overflowing tables. (R2)

## 6. Bigger redesign proposals

### 6.1 Dashboard: "state, then trend, then detail"

The status strip replaces the need to read six KPIs. KPIs become four, each coloured by state.
Bays follow in order of the team's questions: alive, heat stress, what changed, then everything.

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Dashboard                                    [24h|7d|30d|90d|All] [Customize] │
├──────────────────────────────────────────────────────────────────────────────┤
│▌● 1 buoy silent — SCOUT-01 last heard 15 d ago (Wed 18 Nov 21:03 UTC)        │  status strip
│▌  shore-1-bench has not checked in for 15 d.         [Open SCOUT-01 →]        │  --failed 8% fill
├──────────────┬──────────────┬──────────────┬───────────────────────────────────┤
│ BUOYS LIVE   │ PACKETS 7 D  │ LOWEST BATT. │ HEAT STRESS                       │  4 KPIs, 24px values
│ 0 of 1  (red)│ 0 / 21 (red) │ 4.05 V ~41 d │ Not set up → Settings             │
├──────────────┴──────────────┴──────────────┴───────────────────────────────────┤
│ Fleet                                                     (rows link to buoy) │
│ SCOUT-01  ■ Silent 15 d  · 27/48 pkts · 4.05 V · Humidity high ×2 · v0.1.0     │  one line per buoy
├──────────────────────────────────────────────────────────────────────────────┤
│ Water temperature (°C)                         ░░░ no data since 18 Nov ░░░░░ │  hatched gap band
│ 21.8 ┤╲                                        ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ 21.4 ┤ ╲                                       ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ 21.0 ┼──┴────────┬───────────┬───────────┬──────────── │
│      18 Nov     22 Nov      26 Nov      30 Nov      4 Dec                      │
├──────────────────────────────────────────────────────────────────────────────┤
│ What changed (last 7 d) — 3 events                         [All activity →]   │
│ 19 Nov  David renamed buoy 1: Bench Test → SCOUT-01                            │
├──────────────────────────────────────────────────────────────────────────────┤
│ Every metric (collapsed by group: Water ▸  Soundscape ▸  Power & housing ▸)    │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Spec.**

- **Status strip:** 56 px tall, 3 px left rule in the state token, 8 % tint fill, 16 px/24 px
  sans 600 for line 1 and 13 px for line 2. A link key sits on the right.
- **KPI row:** 4 columns on the 12-column grid, 24 px between them. Label 12 px mono caps; value
  24 px 700 in the state colour; caption 13 px muted.
- **Fleet:** one line per buoy at 44 px, sharing the Fleet page's column tokens. Below 640 px it
  becomes a card (R1).
- **What changed:** the last 5 audit events for buoys and settings. Sign-ins are excluded.

### 6.2 Buoy page (new): `/fleet/?buoy=N`

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Fleet › SCOUT-01                                              [⋯ admin]      │
│ SCOUT-01  ■ Silent · last heard 15 d ago · next expected 08:10 UTC (unconf.) │
│ v0.1.0 · up 4 min · 3 transmits a day · answered by shore-1-bench            │
├─ Overview ── Readings ── Settings ── Heat stress ── Activity ────────────────┤
│ ┌ Water 21.06 °C ┐┌ Turbidity 1.711 V ┐┌ Battery 4.05 V ┐┌ Housing Sealed ┐  │
│ │ ╲___ 7-day     ││ ╲___              ││ ╲___ ~41 d left ││ since 15 d     │  │
│ └────────────────┘└───────────────────┘└────────────────┘└────────────────┘  │
│ Packets: 27 of 48 expected (56 %) ▇▇▇▁▁▁▁ per day                             │
│ Flags in range: Housing humidity high ×2 (18 Nov)                            │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Tabs** reuse the existing components: Readings is today's Readings page scoped to one buoy;
  Settings is today's buoy editor; Heat stress is the CRW bay for one buoy; Activity is the audit
  log filtered to `buoy:N`.
- **Links:** every buoy name in the app (Dashboard, Fleet, Stations Info, Reports, audit) links
  here.
- **Mobile:** the header wraps to three lines, the tabs become a horizontal scroller with fade
  edges, and the tiles stack.

### 6.3 Activity (audit log as a first-class page)

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Activity              [Buoy ▾] [Person ▾] [Type ▾]  [☐ Show sign-ins]         │
├──────────────────────────────────────────────────────────────────────────────┤
│ TODAY                                                                         │
│  05:03  Design Audit (guest) signed in                                        │
│ WED 19 NOV                                                                    │
│  06:45  David made a CSV report · buoy 1 · 12–19 Nov · 27 rows   [Open]       │
│  06:21  David renamed buoy 1   ~~Bench Test~~ → SCOUT-01                      │
│ TUE 18 NOV                                                                    │
│  06:23  Isabella created a station token · shore-1-bench                      │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Day headers:** 12 px mono caps, sticky.
- **Rows:** time in 13 px mono muted, a sentence in 14 px sans; changes inline, old value struck
  through.
- **URL:** filters live in the URL (`/activity/?buoy=1&type=settings`).
- **Keyboard:** `G` then `A` opens it.

## 7. Prioritized backlog

| ID | Page | Finding | Severity | Effort | Suggested Linear title |
|---|---|---|---|---|---|
| R1 | Dashboard (phone) | Health table forces horizontal page scroll at 375 px | Critical | M | firmware: render dashboard fleet table as cards on phones |
| D1 | Dashboard | No single statement of fleet health | High | M | firmware: add fleet status strip to dashboard |
| D2 | Dashboard, Reports | Empty ranges give no path to data | High | S | firmware: show last-reading link in empty dashboard states |
| D3 | Dashboard | Time axis shows unexplained blank after last reading | High | S | firmware: shade no-data gaps in dashboard charts |
| D4 / S2 | Dashboard | Y ticks are thirds, not round numbers | High | S | firmware: fix niceTicks to round tick values |
| D5 | Dashboard | Trace chart stuck at 600 px viewBox | High | S | firmware: bind trace chart width to its bay |
| N3 / 6.2 | Fleet | No buoy page; buoy facts scattered | High | L | firmware: add a buoy detail page to the console |
| N2 / 6.3 | Developer | Audit log buried and unfiltered | High | M | firmware: promote audit log to an Activity page |
| R2 | Dashboard | Clipped tables have no scroll cue at 768–1024 px | High | S | firmware: add scroll shadows to overflowing console tables |
| R5 | Dashboard (phone) | First KPI below the fold on phones | High | S | firmware: put fleet status first on phone dashboard |
| SE1 | Settings | Power and humidity fields lack units, mV vs V | High | S | firmware: show units on buoy settings fields |
| C1 | Dashboard | KPIs not coloured by state | High | S | firmware: colour dashboard KPIs by state |
| Exec 7 / A5 | All | View-only signal inconsistent; reasons only in tooltips | High | M | firmware: unify guest view-only cues across the console |
| C3 | All | Dashed borders overloaded as "disabled" | Medium | S | firmware: restyle disabled controls without dashed borders |
| T1 | All | Ten type sizes; KPI, metric and H1 near-misses | Medium | M | firmware: consolidate console type scale to six steps |
| T2 | All | 11 px mono labels too small | Medium | S | firmware: raise console table header labels to 12 px |
| T3 | Fleet | Sibling time columns use different fonts | Medium | S | firmware: unify relative-time cell typography |
| T4 | All tables | No tabular figures in table cells | Medium | S | firmware: right-align numeric table columns with tabular figures |
| N1 | Menu | Flat, ungrouped navigation | Medium | S | firmware: group console menu into Monitor, Produce, Manage |
| N5 | Sign-in | Lands on Fleet, not Dashboard | Medium | S | firmware: land on dashboard after sign-in |
| R3 | Menu | Full menu kept at 768 px | Medium | S | firmware: collapse console menu to rail under 1024 px |
| R4 | Phone | Hamburger and bottom bar both shown; wrong bar items | Medium | S | firmware: make phone bottom bar the only console nav |
| R6 | Fleet (phone) | Status lacks age on phones | Medium | S | firmware: show silence age in phone fleet status |
| D6 | Dashboard | MM-DD x-ticks at quarter points | Medium | S | firmware: label chart time axes at midnights |
| D7 | Dashboard | "vv0.1.0" firmware label | Medium | S | firmware: fix doubled v in dashboard firmware label |
| D8 | Dashboard | Methodology prose and run-on list in main flow | Medium | S | firmware: collapse dashboard method notes into disclosures |
| D10 | Dashboard | Turbidity shown as value and as "—" on one page | Medium | S | firmware: show turbidity consistently across dashboard bays |
| D11 | Dashboard | Analysis dialog cramped, misleading daily-cycle line, not linkable | Medium | M | firmware: widen metric analysis dialog and make it linkable |
| D13 | Dashboard | Keycaps shown while shortcuts are off | Medium | S | firmware: enable console keyboard shortcuts by default |
| D14 | All | "Checking your session" flash on each navigation | Medium | M | firmware: render console shell optimistically from cached session |
| F1 | Fleet | Silent buoy shows confident next transmission | Medium | S | firmware: mark next transmission unconfirmed for silent buoys |
| F2 | Fleet | Rows do not link anywhere | High | M | firmware: link fleet rows to the buoy page |
| F4 | Fleet | No battery or packet columns | Medium | S | firmware: add battery and packet columns to fleet table |
| K1 | Dashboard, Reports | Two different range pickers | Medium | S | firmware: share one range picker across console pages |
| K5 / SE4 | Settings | Save button labelled "No changes"; equal-weight keys | Medium | S | firmware: redesign buoy settings action row |
| SE2 | Settings | Digest jargon shown to non-software users | Medium | S | firmware: replace settings digest text with sync status |
| SE6 | Settings | Setting descriptions only on hover | Medium | S | firmware: show buoy setting descriptions inline |
| RD1 | Readings | Fixed 50 rows, no range, QC or export | Medium | M | firmware: turn readings page into a paged raw-data explorer |
| RP1 | Reports | Toolbar wraps to two rows | Medium | M | firmware: fit report builder toolbar on one row |
| RP2 | Reports | Preview too small at fit width | Medium | M | firmware: give report preview the canvas width it needs |
| RP3 | Reports | Empty report repeats "No readings" | Medium | S | firmware: improve empty states in report blocks |
| DV1 | Developer | Raw audit action keys | Medium | S | firmware: show audit actions as plain sentences |
| DV2 | Developer | Masked emails and guest sign-ins clutter audit | Medium | S | firmware: show names and hide sign-ins in audit log |
| A1 | Dashboard | Resize corners 14 px, grips 18 px tall | Medium | S | firmware: enlarge dashboard tile handles to 24 px targets |
| A2 | All | No skip link | Medium | S | firmware: add skip-to-content link to console |
| S1 | Repo | 117 Finder-duplicate files under console | Medium | S | firmware: remove duplicate console source copies |
| S3 | Dashboard | Two chart wrappers duplicate sizing logic | Medium | M | firmware: share one chart sizing hook across console charts |
| AU1 | Sign-in | OAuth buttons absent vs README | Medium | S | docs: reconcile console sign-in providers with README |
| C2 | Settings | Signal meter reused for settings state | Medium | S | firmware: use text badges for buoy settings state |
| L1 | List pages | No max width; tables stretch to 1144 px | Medium | S | firmware: cap console list page width at 1040 px |
| L2 | All tables | Column widths differ and shift | Medium | S | firmware: share fixed column widths across console tables |
| A3 / A4 | Sign-in | No landmarks; slogan as H1; kbd read aloud | Low | S | firmware: fix sign-in page landmarks and headings |
| A6 | Dashboard | Four focus stops per tile | Low | M | firmware: reduce tab stops on dashboard metric tiles |
| A7 / FR4 | Fred | Docked panel uses dialog role | Low | S | firmware: give Fred panel complementary landmark semantics |
| K2 | Dashboard | Range buttons lack arrow-key navigation | Low | S | firmware: make range picker a radio group |
| K3 | Dashboard | One-tab tab bar | Low | S | firmware: hide dashboard view tabs until two views exist |
| K4 | Stations | One-item ⋯ menu for guests | Low | S | firmware: replace single-item action menus with a direct key |
| K6 | Developer | No copy key on curl example | Low | S | firmware: add copy key to developer code blocks |
| T5 | All | Unit styling inconsistent | Low | S | firmware: standardise value and unit styling |
| C4 | Dashboard | Silent and suspect colours close in dark mode | Low | S | firmware: pair status colours with shapes |
| C5 | Dashboard | Heat-stress KPI shows bare dash | Low | S | firmware: show not-set-up state for heat stress KPI |
| N4 | Menu | Developer uses external-link icon | Low | S | firmware: change developer menu icon |
| N6 | All | Document title ignores tab and buoy | Low | S | firmware: include buoy and tab in console page titles |
| L3 / L4 | All tables | Cell padding and section spacing off-grid | Low | S | firmware: align console table padding to the spacing scale |
| D9 / D12 | Dashboard | Tile and KPI copy unclear | Low | S | firmware: rewrite dashboard tile and KPI captions |
| F5 | Fleet | Count in mono caps beside action | Low | S | firmware: move fleet count into bay title |
| ST1–ST3 | Stations | Token vs station wording; no status in Info | Low | S | firmware: lead station info with check-in status |
| RD2–RD4 | Readings | Single chip picker, no stale tint, repeated UTC | Low | S | firmware: tidy readings page header and timestamps |
| RP5 | Reports | Template list lacks thumbnails | Low | M | firmware: show report template thumbnails |
| TM1–TM3 | Team | No last-active; avatar initials; disabled dropdown | Low | S | firmware: polish team list for viewers |
| SE3 / SE5 | Settings | Placeholder-styled values; battery estimate only in confirm | Low | S | firmware: show live battery estimate in buoy settings |
| FR1–FR3 | Fred | No open state; generic prompts; dashed New conversation | Low | S | firmware: polish Fred panel states and prompts |
| AM1 | Account menu | "Match system" wraps | Low | S | firmware: fix account menu appearance control width |
| AU2 / AU3 | Sign-in | Form placement; decorative bars look like loading | Low | S | firmware: tidy sign-in layout on wide screens |
| Customize | Dashboard | Two editor modes; min-height knob | Low | M | firmware: default dashboard editor to content mode |

Linear's `area` list has no `console` value, so the console's own code uses `firmware`. That is
the nearest csen area. Per CLAUDE.md the area names the discipline directory; if the team prefers
a `console` area, add it to the list in CLAUDE.md first.
