# S.C.O.U.T. Documentation

The index of all project documentation. Read it here on GitHub: Notion mirroring has been paused
since 2026-10-23, and the Notion pages are frozen.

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
| Read or write the thesis | [Thesis](#thesis) |
| Build, flash or bench-test the electronics | [Integration Runbook](engineering/integration-runbook.md) |
| Write up a test | [Test Record Template](engineering/test-record-template.md) |
| See what's still undecided | [Open facts](hub/facts.md#open-facts-deliberately-not-settled-yet), [pending decisions](hub/decision-log.md#pending-decisions-not-yet-made) and [open research questions](hub/research/open-questions.md) |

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
| [Source library](hub/research/library/README.md) + [reading notes](hub/research/notes/) | Open-access PDFs and a note per source read; [restricted papers](hub/research/library-restricted/README.md) are listed, not shared |
| [Linear Backlog](hub/linear-backlog.md) | Closed. How the first Linear issues were derived, and where each ended up |
| [Notion Sync Queue](hub/notion-sync-queue.md) | Frozen since mirroring was paused; history only |

## Overview

High-level project definition and status.

| Document | Contents |
|---|---|
| [Project Brief](overview/project-brief.md) | S.C.O.U.T. in one page, in plain language. The public site's assistant reads it first, so update it when a headline fact changes |
| [MVP System Overview](overview/mvp-system-overview.md) | Project vision, primary mission, sensing payload, power strategy, communications, mechanical design, shore station, long-term vision |
| [Project Update — July 2026](overview/project-update-2026-07.md) | Stakeholder findings, engineering progress, and a proposed broadening of scope toward nearshore environmental monitoring (a dated update, not current status) |

## Engineering

Technical design, build plans and design systems.

### System and electronics

| Document | Contents |
|---|---|
| [Engineering Design Document (v0.3)](engineering/engineering-design-document.md) | The full technical design in 22 sections: requirements, architecture, components, communications, energy budget, verification plan, BOM. Its electrical, power and firmware sections describe the future **ESP32-C3 production board**, not the Feather M0 buoy being built; where it differs from [Canonical Facts](hub/facts.md), the facts win |
| [Sensor Selection](engineering/sensor-selection.md) | Candidate sensors tiered V1 / V1.5 / future, with cost, interface, power draw, and vendor links |
| [Sensor String Architecture](engineering/sensor-string-architecture.md) | A multi-depth sensor string for a future version; the capstone buoy has one sensor of each kind at one point ([ADR-0003](decisions/0003-single-point-sensing.md)) |
| [On-Board CSV Data Schema](engineering/data-schema.md) | The microSD log format — columns, units, timestamps; the firmware ↔ shore-station/analytics contract |
| [Electronics Build and Test Plan](engineering/electronics-build-and-test-plan.md) | The staged electronics build, from first sensor reading to deployment, with parts and pass marks per stage |
| [Electronics Drawing Set and Sensor Interface Review](engineering/electronics-drawing-set.md) | Rev B drawings (2026-10-12): block diagram, pin map, cable schedule, takeoffs and every connection, with PDFs |
| [Power Budget Update, 2026-10-05](engineering/power-budget-update-2026-10-05.md) | Draft budget for primary lithium D cells with no solar; battery life depends on the sleep current, not yet measured |
| [Readings per Wake](engineering/readings-per-wake.md) | Published guidance, energy estimate and a proposed burst for temperature and turbidity |
| [Electronics Housing Packing Budget](engineering/electronics-housing-packing-budget.md) | Real component dimensions from Isabella's Rev A datasheets, three candidate cylindrical packing layouts, and the resulting minimum diameter/length/volume for each |
| [Sensor Pod Packing Budget](engineering/sensor-pod-packing-budget.md) | What the turbidity pod's dry and flood chambers must hold, and a first wall-thickness check |

### Firmware and shore station

| Document | Contents |
|---|---|
| [Hardware/Software Integration Runbook](engineering/integration-runbook.md) | **How the software gets onto the hardware** — toolchain, what programs what, and the staged bring-up from bench to field, with a PASS gate at every step. Written to be executed by a Claude session. |
| [First-boot checklist](engineering/first-boot-checklist.md) | Ordered go/no-go for first buoy + shore power-on (keys, Serial banners, WiFi vs USB) |
| [Shore Station (ESP32-S3)](engineering/shore-station.md) | Feather ESP32-S3 + RFM95W wing — LoRa RX, WiFi push, downlink/OTA; [first-boot checklist](engineering/first-boot-checklist.md) |
| [Firmware Remote Settings Plan](engineering/firmware-remote-settings-plan.md) | Which firmware settings change by radio from the console (eight, built 2026-11-04), which stay firmware-only and why, and how the registry, `CMD` v2, packet v5 and console carry them; what is still to verify on hardware |
| [Over-the-Air Firmware Update Design](engineering/ota-firmware-update-design.md) | Listen windows, chunked transfer, signed images and rollback for [ADR-0008](decisions/0008-over-the-air-firmware-updates.md). Built 2026-11-12; not yet run on hardware |

### Testing

| Document | Contents |
|---|---|
| [Layered Test Protocol](engineering/layered-test-protocol.md) | The test stages up to the Hawaii deployment: what is built, how many units, which benchmark, and when |
| [Requirements Test Matrix](engineering/requirements-test-matrix.md) | **Every core requirement with its parameter, pass mark, test, curve and Linear issue**, for mechanical, electronics and software tests; every new test adds a row ([SCO-221](https://linear.app/scout1/issue/SCO-221)) |
| [Test Record Template](engineering/test-record-template.md) | The one format every test uses: a printable one-page summary, then plan, log and result |
| [Dock-Hung Test Rig and Procedure (V1)](engineering/dock-hung-test-rig-procedure.md) | How the float hangs from a host's dock for the seawater systems test: rig, line sizing, daily checks, abort rules |
| [Test Session Log, 2026-11-01 to 2026-11-02](engineering/test-session-log-2026-11-02.md) | Full account of the session behind RR-20 to RR-23 |

Test records are filed with each discipline and indexed in the
[risk-reduction register](../mechanical/test/risk-reduction-register.md).

### Structure, coatings and reviews

| Document | Contents |
|---|---|
| [Buoy Structural Engineering](engineering/buoy-structural/README.md) | Load equations, mass, buoyancy, stability, impact and print settings. Mostly the earlier foam-filled wedge design (v4 and v5), before the one-piece printed float; the folder's index lists each document |
| [Coating Alternatives Analysis](engineering/coating-alternatives-analysis/README.md) | Weighted matrix of seven waterproof coatings for the printed floats; in progress, evidence incomplete |
| [Design Panel Reviews](engineering/reviews/) | Panel-review write-ups (raw source PDF + Markdown transcription) of subsystem architecture — currently the [buoy preliminary design panel review](engineering/reviews/buoy-preliminary-design-panel-review-2026-08.md) |

### Console, public site and design system

| Document | Contents |
|---|---|
| [Console Copy and Format Guide](engineering/console-copy-guide.md) | How the team console writes dates, times, durations, numbers, units and words, so one fact reads the same on every page |
| [Console Review: Multiple Buoys and Stations, Database and Storage](engineering/console-multi-station-and-storage-review.md) | Answers Navid's 2026-10-30 questions from the code: buoy and station linking, deduplication, D1 storage against the free plan, and the gaps found |
| [Console Report Builder Plan](engineering/console-report-builder-plan.md) | Research and design for the Reports page, built 2026-11-18 |
| [Console Design Audit](engineering/console-design-audit-2026-12-03.md) | First pass over the live console (2026-12-03): the ten highest-impact changes, page-by-page findings with severity and effort, redesigns for the Dashboard, a buoy page and an Activity page, and a backlog with Linear titles |
| [Console Design Audit, Second Pass](engineering/console-design-audit-pass-2-2026-12-03.md) | Token-, pixel- and state-level findings (P2-01 to P2-63), colour-blind simulation of the status and series colours, corrections to the first pass, and the design contract every console screen is held to |
| [Console Design Audit Ledger](engineering/console-design-audit-ledger.md) | One row per finding in both console audits, with its outcome, Linear issue and closing PR |
| [Live Dashboard (GitHub Pages)](engineering/live-dashboard.md) | How the public site is built and published. The site shows no buoy data since 2026-12-10; readings are in the [team console](../console/README.md), and most of the page describes the earlier design |
| [Site Design Audit, 2026-12-09](engineering/site-design-audit-2026-12-09.md) | The public site measured against the console design contract; built in [PR #405](https://github.com/David-Chousal/S.C.O.U.T./pull/405) |
| [Site Revamp Plan](engineering/site-revamp-plan.md) | Pages as scenes: fewer words, renders of the real buoy, word budgets ([ADR-0021](decisions/0021-public-site-revamp.md)) |
| [Design System](engineering/design-system.md) | "Tideline" — brand foundations, voice, and every token for the site and dashboard, with computed contrast |
| [Design System — Components](engineering/design-system-components.md) | Every component's anatomy, variants, states and accessibility notes; page templates |
| [Design System — Data Visualization](engineering/design-system-data-viz.md) | Honest telemetry charts: colour scales, units, gaps, freshness, the three-slot packet |
| [Design System Migration](engineering/design-system-migration.md) | Token rename map and steps for moving the public site to Tideline, done in October 2026 ([PR #191](https://github.com/David-Chousal/S.C.O.U.T./pull/191)) |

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
| [FCC 915 MHz Compliance](research/fcc-915-mhz-compliance.md) | The rule, the problem found with the original radio settings, and the 500 kHz fix the firmware now uses |
| [FCC Review Brief](research/fcc-review-brief.md) | Short packet for a qualified reviewer to check the team's FCC reading |
| [Biofouling Antifouling Coatings](research/biofouling-antifouling-coatings.md) | Antifouling products compared on cost, small-quantity availability and reef safety |

## Analysis

Data science methodology for the acoustic pipeline.

| Document | Contents |
|---|---|
| [Coral Bioacoustic Methodology](analysis/coral-bioacoustic-methodology.md) | Full scientific methodology: index definitions, trend detection, seasonal normalization, disturbance detection, health classification, data sources, limitations, and citations |
| [Environmental Telemetry Methodology](analysis/telemetry-methodology.md) | Temperature/turbidity/battery analysis: QC, daily aggregation, NOAA Coral Reef Watch DHW & bleaching alerts, Mann-Kendall trends, turbidity anomalies, with citations |
| [Reef Noise Profile](analysis/reef-noise-profile.md) | What the hydrophone hears on a reef (snapping shrimp, fish, background and engine noise), how the buoy's filters and acoustic summary use those bands, where they overlap, and how to check it with synthetic signals |
| [Acoustic Summary Validation](analysis/acoustic-summary-validation.md) | Does the 14-byte summary the buoy sends track the shore's acoustic indices? Tested on 38 Sesoko clips ([data](analysis/acoustic-summary-validation-results.csv)) |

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
| [Ocean Flotation Test Plan](planning/ocean-flotation-test-plan.md) | The first real-seawater test: site, permissions, safety, tether, dates and go or no-go checks |
| [Gantt Chart and WBS](planning/gantt-and-wbs.md) | How the CSV, script and [PDF](planning/gantt-fall-2026.pdf) task plan fit together |
| [ECE Work Plan 2026–27](planning/ece-work-plan.md) | Isabella's week-by-week plan for the electrical track |
| [JR Weekly To-Do](planning/jr-weekly-todo.md) | John's day-by-day list; Linear is the source of truth |
| [Purchase Log](planning/purchase-log.md) | Every purchase, who paid, whether it arrived, and what still needs buying |
| [Senior Design Funding and Ordering](planning/senior-design-funding-and-ordering.md) | The $1,500 grant, ordering through Quartzy, rules and deadlines |
| [Project Specifications and Block Diagram, 2026-11-01](planning/project-specs-and-block-diagram-2026-11-01.md) | The ECEN 194 assignment: thirteen user needs with measurable specs, and the functional block diagram |
| [Partner Overview, October 2026](planning/partner-overview-2026-10.md) | One page for outside contacts: the project, where it stood, and what we ask for |
| [Senior Design Time Log](planning/time-log.md) | John Ryan Myrdal's hours on S.C.O.U.T., estimated for the past and reported going forward |
| [Advisor Progress Sheet](planning/advisor-progress-sheet/README.md) | One-page weekly sheet for advisor meetings: criteria scored pass or fail against a target, phase Gantt, per-discipline lanes, plan vs actual |
| [Phase 2 Exit Criteria (draft)](planning/advisor-progress-sheet/phase-2-exit-criteria.md) | Draft pass or fail criteria for Phase 2, for the team to edit |
| [Advisor Sheet Commitments, 2026-11-04](planning/advisor-sheets/commitments-2026-11-04.md) | The next steps promised on that week's sheet, saved to score against |
| [Shelved Wedge, Foam and Stem Tasks](planning/shelved-wedge-foam-design-tasks.md) | Work put aside when the buoy moved to a printed float, kept so it can be revived |
| [Dry Lab Hazard Assessment](planning/dry-lab-hazard-assessment-form.pdf) | The lab safety form for the dry lab (PDF) |
| [Signature Page](planning/signature-page.md) | SCU capstone declaration — team members and faculty advisors |

Dated one-off plans are in [`planning/`](planning/): John's
[itinerary for Oct 27 to Nov 3](planning/john-weekly-itinerary-2026-10-27.md), and Isabella's
[progress report](planning/isabella-progress-2026-10-21-to-10-28.pdf),
[bench plan](planning/isabella-bench-plan-2026-10-29.pdf) and
[WBS, Gantt and RACI](planning/isabella-wbs-gantt-raci-2026-11-02.pdf).

## Thesis

| Document | Contents |
|---|---|
| [Thesis](thesis/README.md) | Start here: which text is current, status by chapter, and how to write in it |
| [LaTeX Source](thesis/latex/README.md) | The repo's current text, in the SCU CSEN template |
| [Overleaf Mirror](thesis/overleaf/README.md) ([PDF](thesis/overleaf/scout-thesis.pdf)) | The other version, as it stands in Overleaf. Which one is submitted is not decided |
| [Thesis Outline](planning/thesis-outline.md) | Chapter structure and formatting rules |
| [Chapters 1 to 3 Framework](thesis/framework-chapters-1-3.md) | What each early section asks for and where the evidence is |
| [Guide Compliance Plan](thesis/guide-compliance-plan.md) | The LaTeX checked against the [SCU thesis guide](thesis/reference/scu-engineering-thesis-guide-2025-11-18.pdf) and the [assignment rubric](thesis/reference/chapter-1-2-assignment-and-rubric.md) |

## Decisions

| Document | Contents |
|---|---|
| [Decision Records](decisions/README.md) | Architecture Decision Records — significant, hard-to-reverse choices |

---

## Conventions

**Full reference: [CONVENTIONS.md](CONVENTIONS.md)** — naming, file placement, formats, git,
units, citations, and a teammate FAQ.

The rules that apply specifically to documents in this directory:

- **One H1 per page.**
- **Summary callout at the top** of each converted document, naming the original source file.
- **Relative links** between documents so navigation works on GitHub and in a local copy.
- **Tables use GFM pipe syntax** — no HTML tables.
- Source documents were converted from `.docx` via `pandoc -t gfm`, then cleaned. Original
  binaries are not retained; this Markdown is the source of truth. The one exception is
  [`assets/presentations/SCOUT-Proposal.pptx`](../assets/presentations/), kept because slide
  decks convert poorly.

## Contradictions between documents

[Canonical Facts](hub/facts.md) holds the settled values, and its
[Open facts](hub/facts.md#open-facts-deliberately-not-settled-yet) table lists what is still
undecided. If a document disagrees with either, follow
[Decisions and disagreements](CONVENTIONS.md#decisions-and-disagreements).
