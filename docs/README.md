# S.C.O.U.T. Documentation

All project documentation, converted to Notion-compatible Markdown. Every page here can be
imported directly into Notion with formatting intact.

---

## Start here

| If you want to… | Read |
|---|---|
| Know what's true, decided, and where the project stands right now | **[Knowledge Hub](hub/README.md)** |
| Know where a file goes or what to name it | **[Conventions](CONVENTIONS.md)** |
| Understand what S.C.O.U.T. is and why | [MVP System Overview](overview/mvp-system-overview.md) |
| See the full technical design | [Engineering Design Document](engineering/engineering-design-document.md) |
| Know what researchers actually need | [Stakeholder Interviews](research/stakeholder-interviews.md) |
| Find the schedule | [Team Timeline](planning/team-timeline.md) |
| Find who to contact and which permits a deployment test needs | [Deployment Strategy](planning/deployment-strategy.md), [Monterey and Santa Cruz dock test](research/monterey-santa-cruz-dock-test-hosts-and-permissions.md), [Hawaii permitting](research/hawaii-deployment-permitting.md) |
| Find the thesis structure | [Thesis Outline](planning/thesis-outline.md) |
| Write the thesis | [Thesis Working Draft](thesis/README.md) |
| Read the thesis as it stands in Overleaf | [Overleaf Mirror](thesis/overleaf/README.md) ([PDF](thesis/overleaf/scout-thesis.pdf)) |
| Edit or compile the thesis in LaTeX | [Thesis LaTeX Source](thesis/latex/README.md) |
| See what's still undecided | [Decision Records](decisions/README.md) |

---

## Knowledge Hub

The always-current, always-cited surface for what S.C.O.U.T. has decided, learned, and where it
stands. **Start here for any "what's true right now?" question.** Updated on every PR
([CLAUDE.md → Standing rule 7](../CLAUDE.md#standing-rules)).

| Document | Contents |
|---|---|
| [Hub README](hub/README.md) | Front door — the six surfaces and how they fit together |
| [Canonical Facts](hub/facts.md) | The values every doc must agree with (the anti-drift keystone) |
| [Decision Log](hub/decision-log.md) | Reverse-chron ledger of every decision, linking to its full record |
| [Status](hub/status.md) + [Journal](hub/journal/) | Current subsystem state + dated history |
| [Design Notes](hub/design-notes.md) | Design-iteration narratives — what concepts were tried for a subsystem, and why |
| [Source Registry](hub/research/sources.md) | Every external work cited, with access status and reading notes |
| [Open Research Questions](hub/research/open-questions.md) | What we still need to learn, and what's been asked |

## Overview

High-level project definition and status.

| Document | Contents |
|---|---|
| [Project Brief](overview/project-brief.md) | S.C.O.U.T. in one page, in plain language. The public site's assistant reads it first, so update it when a headline fact changes |
| [MVP System Overview](overview/mvp-system-overview.md) | Project vision, primary mission, sensing payload, power strategy, communications, mechanical design, shore station, long-term vision |
| [Project Update — July 2026](overview/project-update-2026-07.md) | Stakeholder findings, engineering progress, and a proposed broadening of scope toward nearshore environmental monitoring |

## Engineering

Technical design and component specification.

| Document | Contents |
|---|---|
| [Engineering Design Document (v0.2)](engineering/engineering-design-document.md) | **The authoritative technical baseline.** 22 sections: requirements, mechanical/electrical/firmware architecture, component selection, sensor and audio subsystems, communications, storage, operating timeline, energy budget, battery and solar sizing, assumptions, constraints, verification plan, full BOM |
| [Sensor Selection](engineering/sensor-selection.md) | Candidate sensors tiered V1 / V1.5 / future, with cost, interface, power draw, and vendor links |
| [Sensor String Architecture](engineering/sensor-string-architecture.md) | Vertical multi-depth sensor string layout and placement rationale |
| [On-Board CSV Data Schema](engineering/data-schema.md) | The microSD log format — columns, units, timestamps; the firmware ↔ shore-station/analytics contract |
| [Readings per Wake](engineering/readings-per-wake.md) | Published guidance, energy estimate and a proposed burst for temperature and turbidity |
| [First-boot checklist](engineering/first-boot-checklist.md) | Ordered go/no-go for first buoy + shore power-on (keys, Serial banners, WiFi vs USB) |
| [Hardware/Software Integration Runbook](engineering/integration-runbook.md) | **How the software gets onto the hardware** — toolchain, what programs what, and the staged bring-up from bench to field, with a PASS gate at every step. Written to be executed by a Claude session. |
| [Requirements Test Matrix](engineering/requirements-test-matrix.md) | **Every core requirement with its parameter, pass mark, test, curve and Linear issue**, for mechanical, electronics and software tests; every new test adds a row ([SCO-221](https://linear.app/scout1/issue/SCO-221)) |
| [Test Record Template](engineering/test-record-template.md) | The one format every test uses: a printable one-page summary, then plan, log and result |
| [Over-the-Air Firmware Update Design](engineering/ota-firmware-update-design.md) | Draft: listen windows, chunked transfer, signed images and rollback for ADR-0008; power figures for Isabella's sign-off |
| [Firmware Remote Settings Plan](engineering/firmware-remote-settings-plan.md) | Which firmware settings change by radio from the console (eight, built 2026-11-04), which stay firmware-only and why, and how the registry, `CMD` v2, packet v5 and console carry them; what is still to verify on hardware |
| [Shore Station (ESP32-S3)](engineering/shore-station.md) | Feather ESP32-S3 + RFM95W wing — LoRa RX, WiFi push, downlink/OTA; [first-boot checklist](engineering/first-boot-checklist.md) |
| [Live Dashboard (GitHub Pages)](engineering/live-dashboard.md) | How the shore Pi republishes a self-contained static telemetry dashboard to GitHub Pages — no server |
| [Console Review: Multiple Buoys and Stations, Database and Storage](engineering/console-multi-station-and-storage-review.md) | Answers Navid's 2026-10-30 questions from the code: buoy and station linking, deduplication, D1 storage against the free plan, and the gaps found |
| [Console Design Audit](engineering/console-design-audit-2026-12-03.md) | First pass over the live console (2026-12-03): the ten highest-impact changes, page-by-page findings with severity and effort, redesigns for the Dashboard, a buoy page and an Activity page, and a backlog with Linear titles |
| [Console Design Audit, Second Pass](engineering/console-design-audit-pass-2-2026-12-03.md) | Token-, pixel- and state-level findings (P2-01 to P2-63), colour-blind simulation of the status and series colours, corrections to the first pass, and the design contract every console screen is held to |
| [Console Design Audit Ledger](engineering/console-design-audit-ledger.md) | One row per finding in both console audits, with its outcome, Linear issue and closing PR |
| [Console Copy and Format Guide](engineering/console-copy-guide.md) | How the team console writes dates, times, durations, numbers, units and words, so one fact reads the same on every page |
| [Design System](engineering/design-system.md) | "Tideline" — brand foundations, voice, and every token for the site and dashboard, with computed contrast |
| [Design System — Components](engineering/design-system-components.md) | Every component's anatomy, variants, states and accessibility notes; page templates |
| [Design System — Data Visualization](engineering/design-system-data-viz.md) | Honest telemetry charts: colour scales, units, gaps, freshness, the three-slot packet |
| [Design System Migration](engineering/design-system-migration.md) | Token rename map and the eight-PR plan to move `theme.py` to Tideline (proposed) |
| [Buoy Structural Engineering](engineering/buoy-structural/) | Load equations, mass/buoyancy budget, force tracking, and print settings — grouped together since they cite each other constantly. See the [folder's own index](engineering/buoy-structural/README.md) for what's inside |
| [Electronics Housing Packing Budget](engineering/electronics-housing-packing-budget.md) | Real component dimensions from Isabella's Rev A datasheets, three candidate cylindrical packing layouts, and the resulting minimum diameter/length/volume for each |
| [Design Panel Reviews](engineering/reviews/) | Panel-review write-ups (raw source PDF + Markdown transcription) of subsystem architecture — currently the [buoy preliminary design panel review](engineering/reviews/buoy-preliminary-design-panel-review-2026-08.md) |

## Research

External input and decision tracking.

| Document | Contents |
|---|---|
| [Stakeholder Interviews](research/stakeholder-interviews.md) | Summer 2026 interviews with three NOAA coral reef researchers; consolidated findings and recommended direction |
| [Market Analysis](research/market-analysis.md) | Is there a market beyond the capstone? Scientific and defence ocean monitoring sized against verifiable sources; what is and is not defensible; and §8, the operational sequence to a profitable company — IP gate, buyer pivot, 24-month plan with kill criteria |
| [Systems Decision Matrix](research/systems-decision-matrix.md) | Master taxonomy of every research and design decision area across all disciplines |
| [Monterey and Santa Cruz Dock Test](research/monterey-santa-cruz-dock-test-hosts-and-permissions.md) | Who to contact (harbors, labs, yacht clubs) to hang the test buoy off a dock for about a week, and every permit and permission around it, each tagged verified or not |
| [Monterey Bay Sanctuary Permitting](research/monterey-bay-sanctuary-permitting.md) | What the sanctuary permit coordinator said on 2026-10-16 and what is still unanswered |
| [Hawaii Deployment Permitting](research/hawaii-deployment-permitting.md) | Every permit route for a Kāneʻohe Bay deployment, a question bank for written answers, and a backward schedule |

## Analysis

Data science methodology for the acoustic pipeline.

| Document | Contents |
|---|---|
| [Coral Bioacoustic Methodology](analysis/coral-bioacoustic-methodology.md) | Full scientific methodology: index definitions, trend detection, seasonal normalization, disturbance detection, health classification, data sources, limitations, and citations |
| [Environmental Telemetry Methodology](analysis/telemetry-methodology.md) | Temperature/turbidity/battery analysis: QC, daily aggregation, NOAA Coral Reef Watch DHW & bleaching alerts, Mann-Kendall trends, turbidity anomalies, with citations |
| [Reef Noise Profile](analysis/reef-noise-profile.md) | What the hydrophone hears on a reef (snapping shrimp, fish, background and engine noise), how the buoy's filters and acoustic summary use those bands, where they overlap, and how to check it with synthetic signals |

Implementation lives in [`analytics/`](../analytics/README.md).

## Planning

Schedule, meetings, and administrative records.

| Document | Contents |
|---|---|
| [Team Timeline](planning/team-timeline.md) | Phase 0–6 work plan from kickoff through Hawaii deployment, with parallel per-discipline tracks |
| [Meeting Notes](planning/meeting-notes.md) | Running team design meeting notes |
| [Deployment Strategy](planning/deployment-strategy.md) | Hawaii for reef data, Monterey or Santa Cruz for a systems test, and the permitting next steps |
| [California vs Hawaii: Test Assumptions](planning/california-vs-hawaii-test-assumptions.md) | What differs between the California stand-in test and Hawaii, and why each difference is acceptable or a limit |
| [Unit Naming Options](planning/unit-naming-options.md) | How each buoy is named: `SCOUT-NN: NAME` is decided, the names themselves are still options ([SCO-121](https://linear.app/scout1/issue/SCO-121)) |
| [Gantt Chart and WBS](planning/gantt-and-wbs.md) | How the CSV, script and PDF task plan fit together |
| [Senior Design Time Log](planning/time-log.md) | John Ryan Myrdal's hours on S.C.O.U.T., estimated for the past and reported going forward |
| [Advisor Progress Sheet](planning/advisor-progress-sheet/README.md) | One-page weekly sheet for advisor meetings: criteria scored pass or fail against a target, phase Gantt, per-discipline lanes, plan vs actual |
| [Phase 2 Exit Criteria (draft)](planning/advisor-progress-sheet/phase-2-exit-criteria.md) | Draft pass or fail criteria for Phase 2, for the team to edit |
| [Signature Page](planning/signature-page.md) | SCU capstone declaration — team members and faculty advisors |
| [Thesis Outline](planning/thesis-outline.md) | **Current running outline** of the senior design thesis: every chapter and section, formatting rules, version history |

## Decisions

| Document | Contents |
|---|---|
| [Decision Records](decisions/README.md) | Architecture Decision Records — significant, hard-to-reverse choices |

---

## Conventions

**Full reference: [CONVENTIONS.md](CONVENTIONS.md)** — naming, file placement, formats, git,
units, citations, and a teammate FAQ.

The rules that apply specifically to documents in this directory:

- **One H1 per page.** Notion uses it as the page title.
- **Summary callout at the top** of each converted document, naming the original source file.
- **Relative links** between documents so navigation survives both GitHub and Notion import.
- **Tables use GFM pipe syntax** — Notion's importer does not reliably parse HTML tables.
- Source documents were converted from `.docx` via `pandoc -t gfm`, then cleaned. Original
  binaries are not retained; this Markdown is the source of truth. The one exception is
  [`assets/presentations/SCOUT-Proposal.pptx`](../assets/presentations/), kept because slide
  decks convert poorly.

## Known documentation issues

Contradictions found during the August 2026 documentation audit. Resolved items are struck
through with their resolution; the remaining open ones are marked ⏳ with an owner:

| Issue | Detail |
|---|---|
| ✅ ~~MCU and radio conflict~~ | **Resolved** by [ADR-0001](decisions/0001-mcu-and-radio-selection.md) (2026-08-14): Feather M0 + RFM95 build platform, ESP32-C3 + SX1262 future production target |
| ✅ ~~Deployment depth~~ | **Resolved: 2–8 m** max, confirmed against the actual Hawaii site (was 5–8 m). The ~30 m on the sensor-string diagram image is outdated and should be re-exported |
| ✅ ~~LoRa range~~ | **Resolved: ~2 km line of sight** ([Adafruit RFM9x FAQ](https://learn.adafruit.com/adafruit-feather-m0-radio-with-lora-radio-module/radio-range-faq)); ~100 yd / 15–20 km corrected. Actual over-saltwater range to be measured in Phase 4 |
| ✅ ~~Sensor count~~ | **Resolved** by [ADR-0003](decisions/0003-single-point-sensing.md): one sensor per modality deployed; extras are field spares; multi-depth deferred |
| ✅ ~~Hydrophone part~~ | **Resolved 2026-10-12: Aquarian H2dM** (3.5 mm plug-in power, 6 m cable; [SCO-8](https://linear.app/scout1/issue/SCO-8) Done 2026-10-16). Not bought yet: waits on funding ([SCO-158](https://linear.app/scout1/issue/SCO-158)) |
| **Dissolved oxygen status** ⏳ | Wanted (meeting notes, interviews), V1.5 in sensor-selection, absent from EDD/BOM. **Owner: Isabella (ECE)** — [SCO-11](https://linear.app/scout1/issue/SCO-11), `Needs Decision` |
| ✅ ~~Academic year~~ | **Resolved: 2026–2027.** No stray 2025–2027 remains in the docs |
| **Audio over LoRa** | EDD states raw audio is stored onboard and never transmitted. Any plan to transmit waveform data contradicts the design baseline and is not bandwidth-feasible |
