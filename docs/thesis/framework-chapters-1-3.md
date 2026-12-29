# Thesis Framework: Chapters 1 to 3

> **Summary** — A fill-in framework for Chapter 1 (Introduction), Chapter 2 (User Research) and Chapter 3 (Design and
> Rationale). It is not thesis text. Every SCU CSEN template section is kept, with the same names and order. Material that
> comes from somewhere else is marked **[Addition]** and sits as a subsection inside a template section. Each section lists
> what is asked, what evidence goes in, where that evidence is in the repo, what exists now, and what only a person can
> supply. Status describes the LaTeX source as of 2026-12-28.

---

## How to use this file

**Status:** *Written* means real text covers the request. *Partial* means some text or material is in the thesis files.
*Empty* means only template text or a placeholder. Repo material that is not yet in the thesis does not change the status.

**Paths** are from the repo root. `latex/` means `docs/thesis/latex/`.

**Requirement sources, highest first**

| Rank | Source | What it gives | Limit |
|---|---|---|---|
| 1 | CSEN template: `latex/0010-master.tex`, `0100-introduction.tex`, `0200-research.tex`, `0300-design.tex` | Section names, order, red instruction boxes | The red boxes for Problem Statement, Objectives and Our approach were already replaced by text in every repo copy, so their wording is not known |
| 2 | SCU thesis guide PDF (rev. 11/18/2025) | Nothing for these chapters from the local copy | `ThesisGuideEngineering_2025_SCU.pdf` on John's machine has only 2 pages (cover and a note). The annotated outline the [Thesis Outline](../planning/thesis-outline.md) cites (Appendix 5) is not in it. The School of Engineering formatting guidelines it links to were not read |
| 2 | [Thesis Outline](../planning/thesis-outline.md) | Formatting rules, earlier 11-chapter outline | Superseded as a structure |
| 3 | Pull requests 156, 199, 221, 325, 422 | 156 outline; 199 Markdown drafts; 221 LaTeX source; 325 calculations and rationale moved into the body; 422 (open) adopts the CSEN chapters | 422 asks whether ECEN and GENG degree rules accept these chapters. Not checked |
| 4 | [Meeting notes](../planning/meeting-notes.md) | Advisor remarks on the thesis | See below |

**Advisor remarks that apply to these chapters**

| Date | Remark |
|---|---|
| 2026-10-21 | The body carries the story (concept, context, iteration, result, impact); the appendices carry the evidence. Write an alternatives analysis only for decisions that changed the design: criteria, options, ranking, decision, justification, impact |
| 2026-11-04 | Justify temperature accuracy with cited data on shallow-water swings. Give a more accurate probe and its cost as a future upgrade. Frame cost tiers against what the sponsor would accept |
| 2026-12-02 | Drafts of the first half should be done by the end of fall quarter. The thesis must meet each department's requirements, and the CSEN rules are the strictest |
| 2026-12-04 | Back the fin design choice with an impact analysis, with and without fins ([SCO-335](https://linear.app/scout1/issue/SCO-335)) |

**Rules for every section**

- Delete every red box, the "Delete me later" material, all `EXAMPLE` figures, and the "- example middle chapter" suffix on the Chapter 2 and 3 titles.
- The template asks for at least 20 figures in the whole report (`0010-master.tex`).
- `latex/0300-design.tex` has hand-typed italic captions "Figure 5.1", "5.2" and "5.3" under figures that already have
  `\caption`. Each duplicates the caption, with the wrong chapter number for Chapter 3. Delete them, keep any useful note
  text (move it into the body or the `\caption`), and number figures with `\label` and `\ref`.
- Figure captions go below, table captions above. IEEE references. Whole thesis 50 to 80 pages (Thesis Outline).
- Cite a repo document or a DOI for every factual claim.
- Times 12 pt, 1.5 line spacing, 1 in margins; equations typeset, numbered consecutively, variables defined. `scu-thesis.cls` is what actually sets the layout.

**Owners.** `CLAUDE.md` gives the disciplines: Isabella (ECEN) hardware and power, John (GENG) buoy, field and deployment,
David (CSEN) firmware, data pipeline and shore station. Writing tasks on record: moving calculations and rationale into
the thesis is John's (SCO-207); David mirrors the thesis into LaTeX (SCO-228). The owner of Chapter 1 (SCO-206)
conflicts (C10). Where no owner is shown below, the repo names none. Owners shown in 3.1 to 3.8 and 3.11 without an issue number are by discipline area, not a recorded assignment.

## Resolve before filling

Status of each disagreement found in the repo, as of 2026-12-28.

| # | Conflict | Status | Affects |
|---|---|---|---|
| C1 | Packet was given as 44 bytes | **Resolved.** 46 bytes ([facts](../hub/facts.md), [ADR-0010](../decisions/0010-acoustic-summary-over-lora.md)). Chapter 1 fixed | 1, 3 |
| C2 | Microphone called a later addition | **Resolved.** The hydrophone is in the V1 payload, chosen, not bought ([ADR-0005](../decisions/0005-v1-sensing-payload.md), [facts](../hub/facts.md)). Chapter 1 fixed | 1, 3 |
| C3 | Mooring: anchor, authorized structure or hung from a boat | **Resolved for the spring break test:** it hangs from John's boat ([decision log](../hub/decision-log.md), 2026-12-22). [ADR-0004](../decisions/0004-reef-safe-anchoring-and-mooring.md) remains the design approach. **Open:** the route for the rest of the live deployment (team) | 1, 3 |
| C4 | Depth: deployment 2 to 8 m ([facts](../hub/facts.md)); seal target 5 m (EDD); test protocol 8 m equivalent | **Open.** The team must say which depth the seals must meet. Chapter 3 says so plainly | 1, 3 |
| C5 | EDD section 2 still says one transmission and six samples a day, LiFePO4 and solar | **Resolved.** A superseded note is now on EDD section 2. Do not copy that section into requirements. Sampling and power rows of the EDD still need the owners' rewrite | 3 |
| C6 | Power source and one-year life | **Resolved in wording:** two lithium D cells is the working direction and the life is calculated, not measured ([facts](../hub/facts.md)). **Open:** [ADR-0007](../decisions/0007-primary-cell-power-source.md) itself (Isabella, with Dr. Shoba Krishnan's review) | 1, 3 |
| C7 | Cost: $5,000 described as a limit named by researchers and a selling point | **Resolved.** It is the team's engineering target, not a differentiator; one interview records only that it was discussed ([interviews](../research/stakeholder-interviews.md), [Market Analysis](../research/market-analysis.md)). Chapter 1 and [facts](../hub/facts.md) fixed. The sponsor's under-$30,000 remark (2026-11-04) is not used in the thesis | 1, 2, 3 |
| C8 | Test Assembly 10 given as not printed or weighed | **Resolved.** Reported printed and coated 2026-12-04, no weight recorded ([journal](../hub/journal/2026-12-04.md)). Chapter 3 and [facts](../hub/facts.md) fixed | 3 |
| C9 | O-ring face seals described as current | **Resolved.** The electronics housing is epoxy-sealed, one-time-use; the O-ring design is history; the pod keeps a face seal ([decision log](../hub/decision-log.md), 2026-11-20). Chapter 3 and C.6.1 fixed | 3 |
| C10 | Chapter 1 owner: the [meeting notes](../planning/meeting-notes.md) (2026-10-21) give SCO-206 to John; [John's itinerary](../planning/john-weekly-itinerary-2026-10-27.md) (2026-10-28) says it is Isabella's | **Open.** John and Isabella decide | 1 |
| C11 | Fin damping: 4 to 8 percent (2026-12-02 meeting) against about 2 percent of critical at best ([SCO-309](https://linear.app/scout1/issue/SCO-309)) | **Open.** No clean run is filed. John files a test or analysis; until then the thesis states no percentage | 3 |

---

## Chapter 1: Introduction

Template sections: Problem Statement, Background or Related Work, Objectives, Our approach (`0100-introduction.tex`).
The chapter opens with a short unnumbered introduction, already written.

### 1.1 Problem Statement

**Status:** Written (problem, six criteria). **Owner:** Conflicting, John or Isabella (SCO-206, C10).

**Asks:** State the problem. Template wording not available (see sources table).

| Subsection | Evidence, figures, tables | Sources |
|---|---|---|
| Problem and criteria (as written) | Six numbered criteria; they should trace to 2.2 and 3.9 | `docs/research/stakeholder-interviews.md`, `docs/hub/facts.md` |
| **[Addition]** Technical and societal significance (earlier outline 1.2) | Figure: a reef or deployment-context photo with credit | `assets/photos/README.md`, `docs/hub/research/sources.md` |

**Gaps:** C4 is open. Cite the interviews and confirm the three researchers agree to be named.

### 1.2 Background or Related Work

**Status:** Empty. **Owner:** Conflicting, John or Isabella (SCO-206, C10).

**Asks:** Who else has worked on this or similar problems, with most of the citations here; for applied projects, existing
programs that will use the work; which systems exist and why they are inadequate (red box).

| Subsection **[Addition]** (earlier outline, chapter 2) | Evidence, figures, tables | Sources |
|---|---|---|
| Coral reef health and nearshore monitoring | Citations on decline, heat stress, runoff, satellite limits | `docs/hub/research/notes/`, `latex/1150-references.bib` |
| Existing platforms and why they fall short | **Table:** cost, sensors, data delivery, service interval, per platform. Figure: photo or diagram of a comparable system, if licensed | `docs/research/market-analysis.md`, `docs/hub/research/sources.md` |
| Past SCU and related projects | IRIS, MANTARAY, marine robot theses | `docs/hub/research/sources.md` (senior design thesis references) |
| Programs that would use the data | NOAA Coral Reef Watch; satellite ground-truthing | `docs/research/stakeholder-interviews.md`, `docs/analysis/telemetry-methodology.md` |
| Low-power radio over water | LoRa-at-sea literature | `docs/hub/research/notes/` (jovalekic, parri, gutierrez-gomez) |
| Coral reef bioacoustics | Short; the hydrophone is in the V1 payload | `docs/analysis/coral-bioacoustic-methodology.md`, `docs/analysis/reef-noise-profile.md` |
| Gaps this project addresses | One closing paragraph that leads into Objectives | Market analysis, interviews |

**Optional [Addition] subsections** from the earlier outline: governing principles, patents, additive manufacturing for
marine structures. Include only if a department requires them.

**Gaps:** Comparison numbers need checking against vendor pages. Patents: market research concluded there was little
patent potential in the parts, and the team then decided to patent the system as a whole
([SCO-95](https://linear.app/scout1/issue/SCO-95); [meeting notes](../planning/meeting-notes.md) and
[decision log](../hub/decision-log.md), 2026-08-31). That was direction only, with no claim drafted or route chosen, and
it described a solar-powered buoy (solar has since been removed). Whether the team or SCU owns the IP is still open
([open questions](../hub/research/open-questions.md)), so patent text must not claim ownership or a filing.

### 1.3 Objectives

**Status:** Written (eight objectives). **Owner:** Conflicting, John or Isabella (SCO-206, C10); whole team confirms.

**Asks:** State the objectives. Template wording not available.

| Subsection | Evidence, figures, tables | Sources |
|---|---|---|
| Objectives (as written) | Optional table: objective, requirement, where evaluated (Chapter 5) | `docs/engineering/requirements-test-matrix.md` |
| **[Addition]** Scope: MVP, target and stretch goals (earlier outline 1.4) | **Table:** in scope, stretch, out of scope | `docs/overview/mvp-system-overview.md`, `docs/decisions/0003-single-point-sensing.md`, `0005-v1-sensing-payload.md` |

**Gaps:** The team must say what counts as MVP, target and stretch. The written text assumes a Hawaii deployment, March
to May 2027; the permit route is marked undecided (recent planning commits, SCO-185).

### 1.4 Our approach

**Status:** Written. **Owner:** Conflicting, John or Isabella (SCO-206, C10); each discipline checks its parts.

**Asks:** Describe the approach. Template wording not available.

| Subsection | Evidence, figures, tables | Sources |
|---|---|---|
| Design principles (as written) | **Figure:** one-picture system overview (buoy, shore station, console) | `assets/diagrams/system-block-diagram-2026-10-14.svg` |
| **[Addition]** Thesis organization (earlier outline 1.5) | One paragraph naming Chapters 2 to 9 | `docs/thesis/README.md` |

**Gaps:** The power source is still open (C6, ADR-0007). The block diagram date must be checked against the current design before use.

---

## Chapter 2: User Research

Template sections: Methods, Stakeholder needs, User stories (`0200-research.tex`). No thesis text yet.

### 2.1 Methods

**Status:** Empty.

**Asks:** Methods used to find user needs (storyboards, interviews, surveys); how the data was analyzed; include an example.

| Subsection | Evidence, figures, tables | Sources |
|---|---|---|
| Interviews | **Table:** interviewee, role, date, format, topics. Summarize and point to Appendix G (not yet assembled) | `docs/research/stakeholder-interviews.md`, `docs/overview/project-update-2026-07.md` |
| Analysis of the data | How findings became needs | Same |
| Worked example (template asks for it) | **Figure or table:** one finding traced to need, user story, requirement. Candidate: delayed data access (Barkley), daily delivery, criterion 3 | Same |
| **[Addition]** Desk research | Literature and market review as a second method | `docs/research/market-analysis.md` |
| **[Addition]** Permitting research | Agencies as a source of constraints. Contact with DLNR, the Coast Guard and the Army Corps was reported on 2026-12-04 (the 2026-12-02 advisor meeting also reports email replies from the Army Corps and a Coast Guard office); no written replies are filed (SCO-185) | `docs/research/hawaii-deployment-permitting.md`, `docs/planning/meeting-notes.md` |

**Gaps (person needed):** Interview dates, format, questions asked, who interviewed, how notes were analyzed, consent to
name. The repo records only "Summer 2026" and three NOAA researchers. No survey or storyboard is on record; do not
claim one.

### 2.2 Stakeholder needs

**Status:** Empty.

**Asks:** Who the stakeholders are; a short description of each and their needs; where needs differ; personas if useful;
whose needs the system prioritizes; who is out of scope.

| Stakeholder (candidate) | Evidence on record | Priority |
|---|---|---|
| Reef researchers | Interviews | To be stated by the team |
| Watershed managers, reef scientists | Named as audiences in the July update; none interviewed on record | To be stated |
| Coastal managers | Named by Thomas Oliver as potential users (interview summary, section 3, Stakeholders) and in the July update; not interviewed | To be stated |
| Tourism agencies | Named in an interview (Oliver, same section) but not interviewed | To be stated |
| Public health groups | Named in an interview (Oliver) but not interviewed | To be stated |
| Environmental organizations | Named in an interview (Oliver) but not interviewed | To be stated |
| Municipal agencies | Named in an interview (Oliver) but not interviewed | To be stated |
| NGOs, restoration groups, resorts, governments | Listed in the MVP overview; none interviewed on record | To be stated |
| Whoever deploys and services the buoy | Maintenance findings in the interviews | To be stated |
| Permitting agencies, boaters, host site | Permitting research; these set constraints more than needs | To be stated |
| Advisors and SCU | Meeting notes | To be stated |

| Subsection **[Addition]** | Evidence, figures, tables |
|---|---|
| Where needs differ | Table. Candidates: interviewees differ on acoustics (Oliver more cautious); researchers want more sensors and depths, while cost and power push toward fewer |
| Priority and out of scope | One paragraph |
| Persona (optional) | **Figure:** one persona card per priority stakeholder |
| Needs summary | **Table:** need ID, need, source interview, requirement ID in 3.9 or 3.10 |

**Sources:** `docs/research/stakeholder-interviews.md`, `docs/overview/project-update-2026-07.md`,
`docs/overview/mvp-system-overview.md`, `docs/research/hawaii-deployment-permitting.md`.

**Gaps:** The priority ranking is a team decision. The sponsor mentioned on 2026-11-04 (name uncertain in the
transcript) needs confirming before appearing as a stakeholder.

### 2.3 User stories

**Status:** Empty. No user stories exist in the repo outside the template example.

**Asks:** One or more stories per prioritized stakeholder, "As a ..., I want ..., so that ...", grouped by stakeholder,
informing features and testing.

| Subsection | Evidence, figures, tables |
|---|---|
| One subsection per priority stakeholder (template layout) | Numbered stories (US-1, US-2) so 3.2 can cite them |
| **[Addition]** Traceability | **Table:** story, use case, requirement |

**Candidate topics for the team to write and confirm** (from findings or built features, not from a user's words):

| Stakeholder | Topic | Basis |
|---|---|---|
| Researcher | See temperature and turbidity within a day | Interviews |
| Researcher | See bleaching heat stress for the site | Interviews, console |
| Researcher or manager | Be alerted to a threshold or a silent buoy | Console email alerts |
| Researcher | Export data for analysis | Console reports and API |
| Maintainer | Go long periods without servicing; know when the buoy is failing or leaking | Interviews, humidity alert |
| Maintainer | Change buoy settings without recovering it | Remote settings |

**Gaps:** Stories should be checked with at least one real user if possible. None has been.

---

## Chapter 3: Design and Rationale

Template sections, in order: Design, Use Case Overview, Use Case Descriptions, Use Case Diagram(s), Class Diagram,
Sequence Diagram, State Diagram, Component Diagram, Functional requirements, Non-functional requirements, Rationale
(`0300-design.tex`).

### 3.1 Design

**Status:** Partial (design environment and mechanical design only; no C4 diagrams).

**Asks:** High-level description of the system that supports the use cases; C4 system context and container diagrams
(red box).

| Subsection | Evidence, figures, tables | Sources | Status, owner |
|---|---|---|---|
| Overview | **Figure:** C4 system context. **Figure:** C4 containers (buoy firmware, shore firmware, console worker and database, web app) | `firmware/README.md`, `console/README.md`, `docs/engineering/shore-station.md` | Empty. No C4 diagram exists. David |
| **[Addition]** Concept of operations | Figure: deploy, sample, transmit, view, recover | `docs/engineering/integration-runbook.md` | Empty |
| **[Addition]** Design environment and load definition | Table of survival values (drafted) | `latex/0300-design.tex`, `docs/engineering/buoy-structural/structural-load-framework.md` | Written. John |
| **[Addition]** Mechanical design: float; chassis, load path, mooring; housing, pod, seals; stability | Figures: assembly, current float, housing flange, GZ curve, FEA stress plot, packing diagram. Tables: iteration and result | `docs/thesis/appendix-c-calculations.md`, `appendix-d-test-procedures-and-logs.md`, `mechanical/`, `assets/diagrams/` | Partial (C4, C11 open). John |
| **[Addition]** Electrical and power | **Figure:** schematic. **Figure:** electrical block diagram. **Table:** daily energy budget | `hardware/schematics/scout-reva-schematic.pdf` (Rev A, check it is current), `docs/engineering/drawings/`, `docs/engineering/power-budget-update-2026-10-05.md` | Empty. Isabella |
| **[Addition]** Firmware | Duty cycle, sleep, fault recovery, over-the-air updates. Diagram goes in 3.7 | `firmware/src/main.cpp`, `firmware/README.md`, `docs/engineering/ota-firmware-update-design.md` | Empty. David |
| **[Addition]** Communications and shore station | **Table:** radio settings. **Table:** packet layout. Link budget, FCC limits | `docs/engineering/data-schema.md`, `docs/research/fcc-915-mhz-compliance.md`, `docs/engineering/shore-station.md` | Empty. David |
| **[Addition]** Data, console and analytics | **Figure:** console screenshot. Data flow, heat stress, quality control | `console/README.md`, `analytics/telemetry/`, `docs/engineering/live-dashboard.md` | Empty. David |
| **[Addition]** Subsystem integration | **Figure or table:** what each block needs and provides (voltages, pins, specs), as advisors suggested on 2026-10-14 (SCO-188) | `firmware/docs/pin-assignments.md`, `hardware/wiring/` | Empty |

**Test evidence:** `mechanical/test/rr-34-kaneohe-slip-float-2026-12-20.md` (coated empty float in salt water from 2026-12-20; Partial, not yet retrieved or inspected, planned end 2027-01-17). Appendix D stops at RR-18, so cite any later record in `mechanical/test/` directly or extend Appendix D first.

**Gaps:** ECEN material has no draft. Keep Feather M0 values as the build; label ESP32-C3 figures as a future production
target. Long derivations stay in Appendix C.

### 3.2 Use Case Overview

**Status:** Empty.

**Asks:** Brief explanation of how use cases were derived from the user stories.

| Subsection | Evidence, figures, tables | Sources |
|---|---|---|
| Derivation and actors | **Table:** actor, use case ID, user story ID. Candidate actors: researcher, maintainer, console admin, guest | `console/README.md` (roles: guest, member, admin), section 2.3 |

**Gaps:** Depends on 2.3. **Owner:** David (software).

### 3.3 Use Case Descriptions

**Status:** Empty (two campus-tour examples to delete).

**Asks:** Boxed description per use case, as a captioned figure: Actor, Preconditions, Main Flow, Alternate Flow,
Postconditions (template example).

| Candidate use case (confirm) | Alternate flow to cover | Sources |
|---|---|---|
| UC1 View latest readings and history | Buoy late or silent | `console/README.md` |
| UC2 Receive an alert | Email cap reached | `docs/decisions/0015-console-email-alerts.md` |
| UC3 Change a buoy setting remotely | Buoy does not hear the downlink | `docs/engineering/firmware-remote-settings-plan.md` |
| UC4 Connect a shore station and add a buoy | WiFi fails; USB computer fallback | `docs/engineering/shore-station.md`, `console/README.md` |
| UC5 Export a report | Range with no data | `docs/engineering/console-report-builder-plan.md` |
| UC6 Deploy, recover and read the SD card | Leak or damage on recovery | `docs/engineering/integration-runbook.md` |

**Figures:** one box per use case (each counts as a figure). **Gaps:** UC6 needs John's procedure; none is written as a
user manual. Describe only features that exist, or mark them planned. **Owner:** David.

### 3.4 Use Case Diagram(s)

**Status:** Empty.

**Asks:** At least one UML use case diagram showing an overview and the relationships of the text use cases (tikz-uml or
an image).

| Evidence, figures | Sources | Gaps, owner |
|---|---|---|
| **Figure:** UML use case diagram, IDs matching 3.3 | Section 3.3 | Must be drawn. David |

### 3.5 Class Diagram

**Status:** Empty.

**Asks:** At least one UML class diagram with an overview of the system.

| Candidate content | Sources |
|---|---|
| **Figure:** shore station software (packet, reading, receiver, link classes) | `shore/scout_shore/` |
| **Figure (optional):** data model (console database tables, telemetry records) | `console/migrations/`, `analytics/telemetry/model.py` |
| Note: firmware is mostly functions and libraries, not classes; say so rather than invent classes | `firmware/lib/`, `firmware/src/drivers/` |

**Gaps:** Must be drawn from the code as it stands. **Owner:** David.

### 3.6 Sequence Diagram

**Status:** Empty. The template has only an example figure and no instruction text.

| Candidate content | Sources |
|---|---|
| **Figure:** wake, sample, log, transmit, shore receive, console store, user views | `firmware/src/main.cpp`, `docs/engineering/shore-station.md` |
| **Figure (optional):** settings change over the downlink | `docs/engineering/firmware-remote-settings-plan.md` |

**Gaps:** Mark which paths are bench-proven. The over-the-air path has not run on hardware ([facts](../hub/facts.md)).
**Owner:** David.

### 3.7 State Diagram

**Status:** Empty. Example figure only.

| Candidate content | Sources |
|---|---|
| **Figure:** buoy duty cycle (sleep, wake, sample, log, transmit) | `firmware/src/main.cpp`, `firmware/lib/scout_scheduler/` |
| **Figure (optional):** power modes NORMAL, CONSERVE, CRITICAL | `firmware/README.md` |
| **Figure (optional):** firmware update, trial, rollback | `firmware/lib/scout_fw_state/` |

**Gaps:** Battery thresholds are provisional. **Owner:** David.

### 3.8 Component Diagram

**Status:** Empty. Example figure only.

| Subsection | Evidence, figures | Sources |
|---|---|---|
| Component diagram | **Figure:** UML components and interfaces across buoy, shore and console | `firmware/README.md`, `console/README.md`, `docs/engineering/shore-station.md` |
| **[Addition]** System-level architecture (earlier outline 4.4) | **Figure:** hardware and software block diagram. Keep distinct from the C4 containers in 3.1 | `assets/diagrams/system-block-diagram-2026-10-14.svg`, `docs/engineering/drawings/scout-electrical-block-diagram.pdf` |

**Gaps:** SVG needs converting for LaTeX. **Owner:** David, with Isabella for hardware blocks.

### 3.9 Functional requirements

**Status:** Empty.

**Asks:** What the system must do, in the form "system must do ...", written from the system's point of view.

| Subsection **[Addition]** | Evidence, tables | Sources |
|---|---|---|
| By subsystem: sensing, storage, communications, shore and console, deployment | **Table:** ID, "The system must ...", user story or criterion, verification, status | `docs/engineering/requirements-test-matrix.md` (R-01 to R-24, S-01 to S-06), `docs/engineering/engineering-design-document.md` section 2 (stale, C5) |

**Gaps:** The matrix mixes requirements with tests; the team must restate them as "must" sentences. Results belong in
Chapter 5.

### 3.10 Non-functional requirements

**Status:** Empty.

**Asks:** Quality requirements, "system shall be ...".

| Quality | Basis (confirm the number) | Sources |
|---|---|---|
| Endurance, one year or more | facts; R-09 | `docs/hub/facts.md` |
| Cost ceiling | Below $5,000, the team's engineering target (C7) | `docs/research/stakeholder-interviews.md` |
| Waterproof to a stated depth | C4; R-12, R-13 | Requirements matrix |
| Survival and self-righting | R-15 to R-19 | Matrix, Appendix C |
| Reliability and recovery | R-10, R-21 | Matrix |
| Radio compliance | 47 CFR 15.247 | `docs/research/fcc-915-mhz-compliance.md` |
| Sensor accuracy | R-01; advisor asks for cited justification | `docs/engineering/sensor-selection.md` |
| Reef safety | Anchoring and coating | ADR-0004, `docs/engineering/coating-alternatives-analysis/` |
| Security and usability of the console | Sign-in, roles, accessibility | `docs/decisions/0012-authenticated-console.md`, `0019-console-design-contract.md` |
| Modularity and repairability | EDD constraints | EDD section 2 |

**Evidence:** one **table** (ID, "The system shall be ...", measure, verification). **Gaps:** No numeric mark for
turbidity accuracy, hydrophone noise or biofouling (matrix G1, G3, G4); the humidity threshold is a placeholder (G2).

### 3.11 Rationale

**Status:** Partial (flotation and hull only).

**Asks:** Why the system is designed this way, what alternatives were considered, why it is a good choice.

#### [Addition] Concept generation

Goes before the trade studies. Keeps the heading already in `docs/thesis/03-design-and-rationale.md` (earlier outline 4.1).

| Evidence, figures, tables | Sources | Status, owner |
|---|---|---|
| The concepts considered, and what each taught. **Figure:** iteration grid | `docs/hub/design-notes.md`, `assets/diagrams/buoy-18-iterations-grid-2026-12-04.png` | Empty. Owner not named |

#### [Addition] Trade studies and selected concept

| Trade study | Evidence, figures, tables | Sources | Status, owner |
|---|---|---|---|
| Flotation and hull | **Table:** decision matrix. Fin impact analysis (SCO-335) | `docs/hub/design-notes.md`, `docs/thesis/appendix-c-calculations.md` | Partial. John |
| Power source: solar removed (SCO-208) | **Table:** criteria, options, ranking, decision, impact | `docs/engineering/power-budget-update-2026-10-05.md`, `docs/decisions/0002-lifepo4-charging-path.md`, `0007-primary-cell-power-source.md` | Empty. SCO-208 is John's; power is Isabella's |
| Microcontroller and radio | **Table:** options | `docs/decisions/0001-mcu-and-radio-selection.md`, `docs/research/systems-decision-matrix.md` (taxonomy only; its tracking columns are not filled in) | Empty |
| Sensing payload | Why these sensors (turbidity: the Grove 101020752), single point, no dissolved oxygen; turbidity cost tiers | ADR-0003, ADR-0005, `docs/engineering/sensor-selection.md` | Empty |
| Data delivery: summaries, not raw data | Bandwidth argument | `docs/decisions/0010-acoustic-summary-over-lora.md`, `docs/analysis/acoustic-summary-validation.md` | Empty. David |
| Mooring and anchoring | Options; say the live route after spring break is undecided | ADR-0004, `docs/research/hawaii-deployment-permitting.md` | Partial (in Markdown draft under flotation). John |
| Coating | **Table:** criteria, weights, ranking (seven coatings plus a do-nothing baseline, 8 criteria, sensitivity check) | `docs/engineering/coating-alternatives-analysis/` (`README.md`, `scores.csv`) | Empty in the thesis; analysis in progress, picks no winner. John |
| Software platform choices (console, shore station) | Short table | `docs/decisions/0012-authenticated-console.md`, `0018-one-answering-shore-station-per-buoy.md` | Empty. David |

**Coating row:** the analysis was built for the thesis alternatives analysis
([SCO-149](https://linear.app/scout1/issue/SCO-149), [SCO-207](https://linear.app/scout1/issue/SCO-207)). The team must
still state the decision in the thesis ([SCO-246](https://linear.app/scout1/issue/SCO-246)). The records to reconcile:
the analysis README also notes a provisional LeakSeal selection (2026-11-02, John's individual assignment), and the
[decision log](../hub/decision-log.md) (2026-11-06) closes SCO-246 with Flex Seal bought as a substitute. Flex Seal is
not one of the seven scored options, and the log says it is not rated for continuous submersion or tested for reef safety.

#### [Addition] Why the selected design is a good choice

One closing paragraph for the template's "why is it a good choice" request. It ties the selected design as a whole back
to the six criteria in 1.1 and the requirements in 3.9 and 3.10; the trade studies only compare alternatives one decision
at a time. Optional **table:** criterion, requirement IDs, design feature, evidence, met or not yet shown. Do not claim a
criterion is met without a result. **Status:** Empty. **Owner:** not named.

**Gaps:** Include a trade study only if the decision changed the design (advisor, 2026-10-21). Rankings and weights that
were never recorded must be reconstructed and labelled as such, or left out.

---

## Figure plan for these chapters

| Chapter | Planned figures |
|---|---|
| 1 | Reef context, system overview |
| 2 | Worked analysis example, persona (optional) |
| 3 | Iteration grid, C4 context, C4 container, assembly, float, flange, GZ curve, FEA plot, schematic, console screenshot, use case boxes, use case diagram, class, sequence, state, component |

This is comfortably over half of the 20 required for the whole report. Pick from it; do not pad.

## Questions only a person can answer

1. Do ECEN and GENG requirements accept this structure, and does any require content with no slot here?
2. Where is a complete copy of the thesis guide?
3. What were the interview dates, method and questions, and may the interviewees be named?
4. Which stakeholders are priority and which are out of scope?
5. What is MVP, target and stretch?
6. How are C3 (live route), C4, C6 (ADR-0007) and C11 settled?
7. Who owns Chapter 1 (SCO-206), John or Isabella?
8. Who writes Chapter 2? The repo names no one.
9. What did the original template red boxes say for Problem Statement, Objectives and Our approach?
