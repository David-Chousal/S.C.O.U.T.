# Console design audit ledger

> **Summary** — One row per finding in the two console design audits of 2026-12-03
> ([first pass](console-design-audit-2026-12-03.md), [second pass](console-design-audit-pass-2-2026-12-03.md)),
> with its outcome, the Linear issue that owns it and the PR that closed it. Nothing is dropped
> silently: a finding leaves "Open" only as Fixed (with a PR), Won't fix (with a reason) or
> Needs decision; team calls on scope are recorded in their own column. The contract the fixes are held to is
> [ADR-0019](../decisions/0019-console-design-contract.md).

## How to read it

- **ID** is the audit's own: first-pass IDs (D1, N3, SE1…) and second-pass IDs (P2-01…). Findings
  the reports describe without an ID have one here: HP (Help), CZ (Customize editor), EX
  (executive summary) and CP (copy, audit 2 §5).
- **Finding** is the first sentence of the audit row, shortened. The audit row has the evidence.
- **Status** is the implementation state only: Open, Fixed (with a PR), Won't fix (with a
  reason) or Needs decision. A finding stays Open until its fix merges.
- **Decision** records a team call that set or changed the finding's scope, when there was one.
- **PR** names the pull request that fixes the finding; it says "in review" until it merges, and Status turns Fixed then.
- Where the two reports disagree, the second pass and its §1 corrections win (for example, read
  `--failed` as `--negative`).

## Decisions taken 2026-12-03

David answered the seven open design questions on 2026-12-03; they are recorded in
[ADR-0019](../decisions/0019-console-design-contract.md) and the
[decision log](../hub/decision-log.md): a buoy page that holds buoy settings, a top-level Activity
page, the Monitor / Produce / Manage menu, shortcuts kept off (no ⌘K palette), the status-colour
change applied to the shared Tideline source, enabled guest controls that explain on use, and this
contract as an ADR.

## Ledger

| ID | Finding | Status | Decision | Issue | PR |
|---|---|---|---|---|---|
| N1 | The menu order (Dashboard, Fleet, Stations, Readings, Reports, Team, Settings, Developer, Help) mixes watch, | Open | 2026-12-03: Monitor / Produce / Manage | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| N2 | The audit log lives at Developer › Audit log. | Open | 2026-12-03: top-level Activity page | [SCO-330](https://linear.app/scout1/issue/SCO-330) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| N3 | Buoy configuration sits under Settings with personal preferences (Account, Notifications, This browser). | Open | 2026-12-03: buoy page holds buoy settings | [SCO-329](https://linear.app/scout1/issue/SCO-329) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| N4 | The Developer icon is an "external link" glyph, but the page is internal. | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | — |
| N5 | After guest sign-in you land on Fleet, not Dashboard. | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| N6 | No breadcrumbs or object titles inside tab pages | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| L1 | Pages with one short table (Fleet, Stations, Team, Developer) leave 70–80 % of a 1440 px screen blank | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| L2 | Table columns are sized by content, so the same "Last heard / Status" pair lands at different x-positions on F | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | — |
| L3 | Header cells are padded 0 12px 8px, body cells 10px 12px, the actions cell 10px 16px 10px 12px | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | — |
| L4 | No --space-5 (20 px) and no --space-12 (48 px) | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| T1 | Ten font sizes on one page (10/11/12/13/14/15/16/24/26/28) | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| T2 | Mono 11 px uppercase with 0.06 em tracking is used 42 times on the Dashboard (table headers, tags, labels) | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | — |
| T3 | Sibling time columns use different faces: "15 d ago" mono 13 muted, "in 3 h 6 min" sans 14 ink. | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| T4 | tabular-nums is set on KPI and metric values but not on .sc-table body cells, which are sans 14 | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| T5 | Units are styled inconsistently: "21.06 °C" with a small unit on Readings, "4.05 V" with a full-size unit on t | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| C1 | Bad states are not coloured where they matter most | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| C2 | The signal-bar meter means freshness on Fleet and Stations, and settings are default on Settings › Buoys ( | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | — |
| C3 | Dashed borders mean six different things, including disabled. | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| C4 | In dark mode the Silent dot (salmon) sits close to the amber suspect ring; colour alone separates them | Open | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| C5 | CRW alert colours exist (ADR-0017), but with no MMM set the heat-stress KPI is a bare "—". | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | — |
| K1 | Segmented controls differ: Dashboard range 24 h/7 d/30 d/90 d/1 y/All, Reports 24 h/7 d/30 d/Custom | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | — |
| K2 | The time range is a role="group" of buttons with aria-pressed | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| K3 | A tab bar with one tab ("OVERVIEW") whenever no views are saved. | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| K4 | The ⋯ menu for guests holds a single item ("Info"). | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| K5 | "No changes", "Undo", "Hold to restore defaults" are three equal-width dashed keys | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| K6 | The curl block on Developer has no Copy button. | Open | — | [SCO-330](https://linear.app/scout1/issue/SCO-330) | — |
| A1 | Tile resize corners are 14 × 14 px | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| A2 | No skip link | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| A3 | Sign-in page: no landmarks (main is missing) | Open | — | [SCO-333](https://linear.app/scout1/issue/SCO-333) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| A4 | The submit button's accessible name is "Sign in ⏎", because <kbd>⏎</kbd> is read out. | Open | — | [SCO-333](https://linear.app/scout1/issue/SCO-333) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| A5 | Disabled reasons live only in title (for example "Adding a buoy needs the admin role") | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| A6 | Sparklines are tabIndex={0} with arrow-key reading | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | — |
| A7 | Fred's panel is <aside role="dialog"> but non-modal, and it squeezes the page | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| A8 | Zoom to 200 % was not tested end to end in this session | Open | — | [SCO-327](https://linear.app/scout1/issue/SCO-327) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| R1 | Horizontal page scroll at 375 px. | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| R2 | At 768 and 1024 px the health table is clipped by its wrapper with no visible scroll cue | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| R3 | The full 240 px menu stays at 768 px. | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| R4 | Two navigation systems on phones (hamburger and bottom bar) | Open | 2026-12-03: bar is Dashboard, Fleet, Readings, Activity, More | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| R5 | On the phone the view-only note disappears and the first KPI sits at y = 613 px, below the brief and the range | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | — |
| R6 | The phone Fleet table shows Buoy, Status and ⋯ only | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | — |
| S1 | 117 untracked Finder copies ("name 2.tsx", "app 2/") sit under console/ | Fixed | 2026-12-03: David approved; the 137 untracked copies were deleted locally, the ignore rule lands in #376 | — | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| S2 | niceTicks is documented as "four round-number ticks" but returns equal thirds of the domain. | Open | — | [SCO-325](https://linear.app/scout1/issue/SCO-325) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| S3 | Two chart wrappers (plot.tsx, trace-bay.tsx) each re-implement the ResizeObserver and padding. | Open | — | [SCO-325](https://linear.app/scout1/issue/SCO-325) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D1 | No single statement of fleet health | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D2 | The default 7 d range is empty when the fleet is quiet | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D3 | Time-series x-domain runs to now | Open | — | [SCO-325](https://linear.app/scout1/issue/SCO-325) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D4 | Y ticks 21.00 / 21.27 / 21.54 / 21.81. | Open | — | [SCO-325](https://linear.app/scout1/issue/SCO-325) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D5 | The water-temperature trace renders at a 600 px viewBox inside a 1144 px bay, centred with about 270 px dead s | Open | — | [SCO-325](https://linear.app/scout1/issue/SCO-325) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D6 | X-tick labels are "11-18", "11-22" (MM-DD) at quarter points of the span, not at midnights. | Open | — | [SCO-325](https://linear.app/scout1/issue/SCO-325) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D7 | Firmware shows as "vv0.1.0". | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D8 | Methodology prose in the main flow: "Shaded band: the range's middle 50 % (IQR)…", plus a 60-word run-on list  | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D9 | Metric tile copy: "no reading 24 h ago" sits where a delta usually goes, and "→ No clear trend" uses an arrow  | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D10 | The "Latest readings · SCOUT-01" bay shows turbidity "—", while the Turbidity tile above shows 1.711 V. | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D11 | Analysis dialog (metric name): the stats table wraps "21.69 to 21.72" and "SCOUT-01" onto three lines inside a | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D12 | "Restarts · all history: 1 — Uptime that went back to zero". | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | — |
| D13 | Customize shows an "E" keycap, but E does nothing because shortcuts are off by default | Open | 2026-12-03: shortcuts stay off; hide keycaps while off | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| D14 | Every page navigation flashes "CHECKING YOUR SESSION…" with an empty shell, because the static export reloads  | Open | — | [SCO-327](https://linear.app/scout1/issue/SCO-327) | — |
| F1 | A silent buoy shows "Next transmission: in 3 h 6 min · 08:10 UTC". | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| F2 | The buoy name is not a link | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| F3 | The view-only note is missing on this page (present on five others). | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| F4 | No battery, last value or packet-completeness column, although /api/fleet returns battery estimates. | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | — |
| F5 | "1 BUOY" counter in mono caps beside the Add buoy key. | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | — |
| ST1 | "1 ACTIVE TOKEN" beside a station marked SILENT. | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| ST2 | The Info dialog has no status at the top, while "Token: Active" leads and might be read as "station healthy". | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| ST3 | The Station column is about 700 px wide for an 11-character name. | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| RD1 | Fixed "last 50" with no time range, no paging, no export, no chart and no QC marks | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | — |
| RD2 | The buoy picker is a single pressed chip, even with one buoy. | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| RD3 | "Latest reading · Taken 15 d ago" shows no stale state. | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| RD4 | Timestamps "2026-11-18 21:03 UTC" repeat "UTC" on every row. | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| RP1 | The toolbar wraps onto two rows at 1440 px | Open | — | [SCO-332](https://linear.app/scout1/issue/SCO-332) | — |
| RP2 | "Fit width" shows the page at 528 px in a 576 px column, so the text in the preview is about 6 px tall, and "P | Open | — | [SCO-332](https://linear.app/scout1/issue/SCO-332) | — |
| RP3 | A new report with no data renders "SCOUT-01 / No readings in this range" twice. | Open | — | [SCO-332](https://linear.app/scout1/issue/SCO-332) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| RP4 | Range presets differ from the Dashboard's. | Open | — | [SCO-332](https://linear.app/scout1/issue/SCO-332) | — |
| RP5 | Templates are a vertical list with "Use" keys | Open | — | [SCO-332](https://linear.app/scout1/issue/SCO-332) | — |
| TM1 | No "last active" or discipline column. | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | — |
| TM2 | "David" has a one-letter avatar "D" while others have two. | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| TM3 | The role dropdown is disabled with dashed styling for guests (C3). | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| SE1 | Field labels without units: "Conserve below 3200", "Critical below 3100", "Housing humidity alert 70" | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| SE2 | "Nothing requested; the buoy runs its firmware defaults | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| SE3 | Disabled latitude and longitude show placeholder-styled italic grey ("21.46", "-157.79") | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | — |
| SE4 | Buttons "No changes / Undo / Hold to restore defaults" (K5). | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| SE5 | Changing transmits per day shows battery life before and after (Code, README) | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| SE6 | Each setting's description appears "on hover after a short delay" (README) | Open | — | [SCO-329](https://linear.app/scout1/issue/SCO-329) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| DV1 | Audit actions mix raw keys and sentences: report.create, invite.email, next to "Renamed buoy" and "Signed in a | Open | — | [SCO-330](https://linear.app/scout1/issue/SCO-330) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| DV2 | "Who" shows masked emails (d•••@icloud.com) while Team shows names | Open | — | [SCO-330](https://linear.app/scout1/issue/SCO-330) | — |
| DV3 | 200 rows, no grouping and no filters. | Open | — | [SCO-330](https://linear.app/scout1/issue/SCO-330) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| DV4 | The Change column "Name: SCOUT-01 → Bench Test" is mono 11 muted | Open | — | [SCO-330](https://linear.app/scout1/issue/SCO-330) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| FR1 | The "Ask Fred" key does not change appearance while the panel is open (aria-expanded is correct). | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | — |
| FR2 | The three suggested prompts are generic. | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| FR3 | "New conversation" is dashed and disabled when empty (C3). | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| FR4 | Role semantics (A7). | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| AM1 | "Match system" wraps in the segmented control. | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| AM2 | "GUEST · VIEW ONLY" sits only in this menu on phones. | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| AU1 | GitHub and Google buttons do not appear, although the README lists them. | Open | — | [SCO-333](https://linear.app/scout1/issue/SCO-333) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| AU2 | On wide screens the form sits in a 400 px right panel, vertically centred low, and the guest form opens below | Open | — | [SCO-333](https://linear.app/scout1/issue/SCO-333) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| AU3 | The decorative bar pattern at the bottom left reads as a loading indicator. | Open | — | [SCO-333](https://linear.app/scout1/issue/SCO-333) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| AU4 | Landmarks and H1 (A3), kbd name (A4). | Open | — | [SCO-333](https://linear.app/scout1/issue/SCO-333) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-01 | 40 distinct size/line-height/weight combinations. | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-02 | 9 px text exists (9px/12px w400 and w500, 2× each). | Fixed | — | [SCO-332](https://linear.app/scout1/issue/SCO-332) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-03 | Line-heights do not follow a rhythm: 11/14, 11/15, 11/16, 11/22; 12/16, 12/17, 12/18, 12/20; 14/20, 14/21, 14/ | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-04 | Letter-spacing is applied ad hoc: .06em on mono caps, -.01em, -.02em and -.03em on headings and values. | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-05 | Tooltips are set in mono 12/16 (.sc-tip, menu-tooltip.css) | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | — |
| P2-06 | Mono caps labels (.sc-tag) do triple duty: table headers, field labels, and status words ("SILENT", "DEFAULT") | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-07 | Light --negative vs --caution: ΔE 31 for normal vision, 0.6 deutan, 12.0 protan | Fixed | 2026-12-03: change applies to console and public site | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#375](https://github.com/David-Chousal/S.C.O.U.T./pull/375) |
| P2-08 | Dark --negative (#f18b71) vs --annotation (#fd9a73): ΔE 7.8 for normal vision | Fixed | 2026-12-03: change applies to console and public site | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#375](https://github.com/David-Chousal/S.C.O.U.T./pull/375) |
| P2-09 | --series-2 equals --annotation exactly, in both themes. | Fixed | 2026-12-03: change applies to console and public site | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#375](https://github.com/David-Chousal/S.C.O.U.T./pull/375) |
| P2-10 | --series-4 (#9e497d) vs --series-temp (#b15f82): ΔE 11.8 normal (dark 8.3) | Open | — | [SCO-325](https://linear.app/scout1/issue/SCO-325) | — |
| P2-11 | Dark-mode soft tints are nearly neutral: --negative-soft #38373a and --caution-soft #363e3a | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#375](https://github.com/David-Chousal/S.C.O.U.T./pull/375) |
| P2-12 | Status is encoded by colour plus a word in some places (Fleet "SILENT"), colour plus a dot elsewhere (Dashboar | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-13 | Raw colours outside tokens: key bevel rgba(0,0,0,.28) and .14/.2 hover shadows (key.css:5,9-11), guide.css:60, | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-14 | The report builder re-declares the light palette as hex (report-builder.css:23) | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-15 | No ::selection colour, so selection is the browser default blue on stone | Open | — | [SCO-327](https://linear.app/scout1/issue/SCO-327) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-16 | No <meta name="theme-color">, no apple-touch-icon and no web manifest | Open | — | [SCO-327](https://linear.app/scout1/issue/SCO-327) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-17 | No @media (forced-colors: active) rules | Open | — | [SCO-327](https://linear.app/scout1/issue/SCO-327) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-18 | Raw pixel values in spacing properties: 2 px ×60, 1 px ×50, 6 px ×32, 4 px ×32, 3 px ×12, 5 px ×6, 7 px ×2, 10 | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-19 | Dashboard vertical rhythm, measured: H1 → brief 32 px, brief → range 48 px, range → tabs 50 px, tabs → first b | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | — |
| P2-20 | Five control heights on one page: 18, 21, 28, 32 and 34 px | Fixed | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-21 | Segment widths follow their label (41–56 px), so the range control looks ragged. | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | — |
| P2-22 | Token drift between design values and the live app: --topbar is 56 px but the bar renders at 52 | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-23 | Radii: --radius-sm (2 px) 42 uses, plus raw 2px 11×, 1px 3×, 10px once, 50% 5×. | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-24 | Elevation has one token (--shadow-pop) but 18 distinct box-shadow values, mixing bevels, rings and drop shadow | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-25 | The morning brief, segmented controls and inputs carry the key's 3 px bevel, so containers look pressable. | Fixed | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-26 | Nine container breakpoints (section 2, rank 9). | Fixed | 2026-12-03: moved to the navigation PR, so the breakpoints change with the icon rail | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-27 | 10 !important declarations (connections.css:11-12, layout-editing.css:16,92,108-109, overview.css:61-62, repor | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | — |
| P2-28 | 11 durations (1 ms, 60, 80, 120, 180, 200, 220, 240, 500 ms, 1.4 s) and 4 easings (ease, ease-in, ease-out, cu | Fixed | — | [SCO-323](https://linear.app/scout1/issue/SCO-323) | [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376) |
| P2-29 | Every key lifts 1 px and gains a drop shadow on hover (key.css:5) | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-30 | Tooltips show after 500 ms and hide at 120 ms (fields.css:9-11) | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-31 | The signal meter's sc-contact-pulse animates infinite at 1.4 s (signal-meter.css:17) | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-32 | Toasts drop from the top centre with centred text, min-width: 200px; max-width: 320px | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-33 | Focus ring offsets vary: −2, −1, 0, 1, 2, 3 and 4 px across 40 rules | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-34 | Custom-select options lose the outline and rely on a 1.13:1 background (section 2, rank 10). | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-35 | 14 tab stops before the first control in main on the Dashboard (logo, account, Ask Fred, 9 menu links, collaps | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-36 | Shortcuts: G H Dashboard, G F Fleet, G S Stations, G R Readings, G E Reports, G T Team, G P Settings, G D Deve | Open | 2026-12-03: remap and fix conflicts; no ⌘K palette | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-37 | The "Ask Fred" key keeps its resting look while the panel is open. | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | — |
| P2-38 | Menu icons carry the wrong meaning | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-39 | At 720 × 450 (the 200 % zoom equivalent of 1440 × 900), fixed chrome takes 99 px of 450: 22 % of the screen | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | — |
| P2-40 | A failed background poll discards the table and shows only "Can't reach the console | Open | — | [SCO-327](https://linear.app/scout1/issue/SCO-327) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-41 | Pages that refresh every 30 s (Fleet, Stations) never say when the data is from. | Open | — | [SCO-327](https://linear.app/scout1/issue/SCO-327) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-42 | The banner icon does not follow its tone: failed banners use the warning triangle (icon = "warning" default, b | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-43 | Guest Notifications: the full alert builder (presets, five fields, Add alert) is shown to an account that "can | Open | — | [SCO-333](https://linear.app/scout1/issue/SCO-333) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-44 | 404: no app shell, out-of-date copy (section 2, rank 11), the action goes to Fleet, the title is just "S.C.O.U | Open | "Search with ⌘K" action dropped (no palette) | [SCO-327](https://linear.app/scout1/issue/SCO-327) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-45 | Invalid invite: clear message, but no next step beyond "Go to sign in" | Open | — | [SCO-327](https://linear.app/scout1/issue/SCO-327) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-46 | The view-only line in the top bar is per-page and stale within a page | Open | — | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-47 | Loading is a mono status line ("CHECKING YOUR SESSION…"), while a hatched skeleton style (.sc-skel) already ex | Open | — | [SCO-327](https://linear.app/scout1/issue/SCO-327) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-48 | Sticky headers do not stick (section 2, rank 4). | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-49 | Rows have hover backgrounds but are not clickable (Fleet, Stations, Team), so the hover promises an action tha | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-50 | No sorting anywhere, though th[aria-sort] is styled (data-table.css:5). | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-51 | No zebra striping, no row dividers on the Dashboard health table, and 1 px --line dividers elsewhere | Open | — | [SCO-324](https://linear.app/scout1/issue/SCO-324) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-52 | The page header shows the report name twice: "S.C.O.U.T." eyebrow, then "Weekly field summary", then the subti | Open | — | [SCO-332](https://linear.app/scout1/issue/SCO-332) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-53 | Units are spaced inconsistently in the report ("21.06°C", "—FAU", "4.05V") versus the app ("21.06 °C", "4.05 V | Open | — | [SCO-332](https://linear.app/scout1/issue/SCO-332) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-54 | Report charts use different tick logic from the Dashboard: the report shows round ticks (21.0, 21.3, 21.5, 21. | Open | — | [SCO-325](https://linear.app/scout1/issue/SCO-325) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-55 | "Weekly field summary" applied to a 30 d range keeps the "Weekly" name with no hint of the mismatch. | Needs decision | Conflicts with the report builder plan, where a template keeps its own range; the team chooses whether applying it to another range renames it or warns | [SCO-332](https://linear.app/scout1/issue/SCO-332) | — |
| P2-56 | Empty "Notes" and "Turbidity (FAU) — No readings in this range" blocks print as-is. | Open | — | [SCO-332](https://linear.app/scout1/issue/SCO-332) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-57 | The selected template is not highlighted in the Templates list after "Use". | Open | — | [SCO-332](https://linear.app/scout1/issue/SCO-332) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-58 | Units hang outside fields: "Set a value °C", "Never h" | Open | — | [SCO-333](https://linear.app/scout1/issue/SCO-333) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-59 | In the alert editor the builder comes first and the list of your alerts last ("No alerts yet | Open | — | [SCO-333](https://linear.app/scout1/issue/SCO-333) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-60 | The tab is called "This browser" but its section is called "Page settings" | Open | — | [SCO-333](https://linear.app/scout1/issue/SCO-333) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-61 | Account says "Signing in with GitHub or Google under this same verified email links it to this account", but n | Open | — | [SCO-333](https://linear.app/scout1/issue/SCO-333) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| P2-62 | Data requests start late and in two waves | Open | — | [SCO-327](https://linear.app/scout1/issue/SCO-327) | — |
| P2-63 | Good, keep: TTFB 35 ms, DOMContentLoaded 82 ms, CLS 0.000 (fonts are preloaded and self-hosted, with size-adju | Won't fix | The audit lists it as good to keep: nothing to change | [SCO-327](https://linear.app/scout1/issue/SCO-327) | — |
| HP1 | Help: role tags read as metadata (audit 1 §4.9) | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| HP2 | Help: "You are here" diagram box pulls the eye (audit 1 §4.9) | Open | — | [SCO-331](https://linear.app/scout1/issue/SCO-331) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| CZ1 | Customize editor: two modes and a min-height knob (audit 1 §4.1) | Open | — | [SCO-328](https://linear.app/scout1/issue/SCO-328) | — |
| EX7 | Guest view-only cues inconsistent; controls disabled (audit 1 exec #7) | Open | 2026-12-03: enabled controls that explain on use | [SCO-326](https://linear.app/scout1/issue/SCO-326) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| CP1 | Seven date formats for one instant (audit 2 §5.1) | Open | — | [SCO-334](https://linear.app/scout1/issue/SCO-334) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| CP2 | Relative-time wording, "since … ago" (audit 2 §5.2) | Open | — | [SCO-334](https://linear.app/scout1/issue/SCO-334) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| CP3 | Unit spacing, mV vs V, FAU vs V, "°C-wk" (audit 2 §5.3) | Open | — | [SCO-334](https://linear.app/scout1/issue/SCO-334) | [#PRNUM](https://github.com/David-Chousal/S.C.O.U.T./pull/PRNUM) (in review) |
| CP4 | Vocabulary: packet, transmission, reading; Silent vs Never heard (audit 2 §5.4) | Open | — | [SCO-334](https://linear.app/scout1/issue/SCO-334) | [#379](https://github.com/David-Chousal/S.C.O.U.T./pull/379) (in review) |
| CP5 | Bare dashes and errors with no action verb (audit 2 §5.5) | Open | — | [SCO-334](https://linear.app/scout1/issue/SCO-334) | [#379](https://github.com/David-Chousal/S.C.O.U.T./pull/379) (in review) |
