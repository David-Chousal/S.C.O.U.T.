# Thesis Guide Compliance Plan

> **Summary** — Review of [`latex/`](latex/README.md) on 2026-12-31 against the [SCU thesis guide](reference/scu-engineering-thesis-guide-2025-11-18.pdf) and the [Chapters 1 and 2 rubric](reference/chapter-1-2-assignment-and-rubric.md). Estimated score now: **about 10.5 of 15**. No thesis text was changed.

---

Paths are relative to `docs/thesis/` unless they start with `docs/`. "Person" marks what the repo cannot supply.

## Rubric scorecard

Scores are a reviewer's estimate, not a grade.

| Criterion | Now | Missing for full marks |
|---|---|---|
| Background, motivation, significance (4) | 3.2 | No Jesuit values, service or social good in any LaTeX file; no explicit technical and societal significance; no context figure |
| Literature and competitors (4) | 2.8 | No Background chapter; no patents; no principles with equations; one comparison table and no figure; IRIS is a placeholder (`latex/0100-introduction.tex:62`) |
| Goals, objectives, problem, scope (4) | 2.8 | No MVP, Target or Stretch; no included and excluded list; several objectives have no pass mark |
| Organization, formatting, citations (3) | 1.8 | 10 pt and double spacing; `TEAM INPUT NEEDED` text in the PDF; no List of Tables; Chapter 2 is not the assigned chapter |

## Requirement checklist

| Requirement | Status | Evidence |
|---|---|---|
| Problem statement | Met | `latex/0100-introduction.tex:13-27` |
| Significance and Jesuit values | Partial | Reef decline at `:6`; no values text |
| Specific, measurable goals | Partial | Six criteria `:19-26`; objectives `:84-93` |
| Scope in and out, MVP, Target, Stretch | Missing | Only "define the scope", `:27` |
| Roadmap | Partial | One sentence `:129-130`, filed under "Our approach" |
| Chapter 1 length 2 to 4 pages | Missing | 7 pages at 12 pt and 1.5 spacing |
| Chapter 2 is Background, 5 to 8 pages | Missing | `latex/0200-research.tex:2` is User Research, 4 pages; background is about 3 pages inside 1.2 |
| Academic and commercial prior work | Partial | `latex/0100-introduction.tex:33-74` |
| Patents | Missing | No mention in `latex/` |
| Scientific principles with equations | Missing | Only Archimedes, in Chapter 3 |
| Gaps and how this differs | Partial | `latex/0100-introduction.tex:76-77`, one paragraph |
| Figures summarizing prior work | Missing | Only the team's own system overview, `:114-127` |
| IEEE, no reference footnotes | Met | `biblatex` `style=ieee`; no `\footnote` |
| Reference manager | Partial | `latex/1150-references.bib` is hand-kept in the repo; guide prefers Zotero, Mendeley or EndNote |
| Abstract at most 250 words | Met | About 240 words |
| Signature and title pages | Partial | Built; see formatting fixes |
| Automatic ToC, figures, tables | Partial | No `\listoftables`, `latex/0010-master.tex:114` |

## Change list, Chapters 1 to 3

### Where the background lives (decide first)

The template's Chapter 2 is User Research; the assignment's Chapter 2 is Background and Literature Review.

| Option | Effect |
|---|---|
| **A (recommended).** Add "Background and Literature Review" as a new Chapter 2; User Research becomes Chapter 3, Design 4 | Keeps every template section; matches the assignment and guide |
| B. Rename Chapter 2 and fold user research into it | Loses a template chapter |
| C. Expand section 1.2 only | Chapter 1 breaks its 4-page limit; no Chapter 2 |

With A, keep the template heading 1.2 "Background or Related Work" as a half page that points to Chapter 2. Ask the CSEN advisor (Navid) to accept the extra chapter: the 2026-12-02 meeting records that CSEN rules are strictest.

### Chapter 1 (target 4 pages)

| # | File | Change | Source | Pages |
|---|---|---|---|---|
| 1.1 | `latex/0100-introduction.tex` | Move 1.2 (`:33-77`) to Chapter 2; leave a half-page summary | Existing text | -2.5 |
| 1.2 | Same | Add "Technical and societal significance": who is affected, service and social good | `docs/research/stakeholder-interviews.md`; values wording: person, whole team | +0.5 |
| 1.3 | Same | Add a scope table: MVP, Target, Stretch, Excluded (draft below) | Decision log 2026-10-07; person: team and advisors | +0.5 |
| 1.4 | Same | Give each objective a pass mark and a tier; where none exists, say so | `docs/engineering/requirements-test-matrix.md` | +0.2 |
| 1.5 | Same | Make Thesis Organization its own section, one sentence per chapter | New numbering | +0.2 |
| 1.6 | Same | Cut "Our approach" (`:97-112`) by about a third; it repeats Chapter 3 | Existing text | -0.5 |
| 1.7 | Same | Cite the three interviews as IEEE personal communications and record consent to name | Person: John | 0 |

**MVP, Target and Stretch.** The repo does **not** record advisor approval of any of them.

| Tier | What the repo records | Proposed text, to be confirmed |
|---|---|---|
| MVP | 2026-10-07 (GENG): buoy floats and rights itself, one temperature and one turbidity sensor read, a packet reaches the shore station, by 12-04 (limit 12-11) | Use as written |
| Target | Never defined | The six criteria of 1.1, shown in a spring 2027 deployment |
| Stretch | Never defined | Pick from future work: custom ESP32-C3 board, several depths, dissolved oxygen, tracker |
| Excluded | Dissolved oxygen (ADR-0005); raw audio over LoRa (ADR-0010) | Add pH, nutrients, multi-depth string |

Three meanings of "MVP" exist: the May 2026 [overview](../overview/mvp-system-overview.md) (includes 1+ year deployment), 2026-10-07, and 2026-10-30 ("next week's MVP" is one LoRa hop, agreed with Navid). The thesis needs one. The integrated MVP test was not reported done (journal 2026-12-04), so do not write it as achieved.

### Chapter 2, new: Background and Literature Review (target 7 pages)

New file, for example `latex/0150-background.tex`, added to `latex/0010-master.tex`.

| # | Section | Content | Source | Pages |
|---|---|---|---|---|
| 2.1 | Reef health and monitoring | Move 1.2.1, add the decline and satellite evidence | Existing text, `.bib` | 1 |
| 2.2 | Commercial and open platforms | Move 1.2.2; expand the table: cost, sensors, data path, service interval, mooring. Verify each cell | `docs/research/market-analysis.md` section 2; vendor pages: person | 1.5 |
| 2.3 | Academic and SCU work | Move 1.2.3 to 1.2.6; fill IRIS | Person: read the IRIS thesis | 1 |
| 2.4 | Patents | Search moored or LoRa water-quality buoys and reef acoustic buoys; table of patent, claim, difference. Claim no filing or ownership (ownership is open) | Person: a patent search; none is on file | 0.5 |
| 2.5 | Scientific and engineering principles | Numbered equations with variables defined: DHW; NDSI; buoyancy and GM; hydrostatic pressure and hoop stress; link budget; energy budget; turbidity optics | `docs/analysis/telemetry-methodology.md:116`, `coral-bioacoustic-methodology.md:110`, Appendix C, power-budget update; path-loss and turbidity sources: person | 2 |
| 2.6 | Benchmark and gaps | One comparison figure (for example cost against data latency) and a capability matrix; say how S.C.O.U.T. builds on and differs | 2.2 to 2.4 | 1 |

Add at least two figures; credit or redraw anything external.

### User Research (becomes Chapter 3) and Design (Chapter 4)

User Research is not in the assignment's two chapters but follows them.

| # | File | Change | Source |
|---|---|---|---|
| U1 | `latex/0200-research.tex:90,114` | Resolve both placeholders; get one researcher to review the stories | Person: team |
| U2 | Same `:27` | Add interview dates and questions; drop repeated names | Person: John |
| D1 | `latex/0300-design.tex` | Add a requirements table: requirement, numeric specification, test, tier | Requirements test matrix |
| D2 | Same | Move the requirements and trade studies ahead of the subsystem detail if the advisor allows, as the guide orders them | Existing text |
| D3 | Same `:714-750` | Reconcile "Rubber spray, provisionally" with "Flex Seal is the final coating"; keep the untested-for-submersion caveat | Decision log 2026-12-28 |
| D4 | Same, `latex/0100-introduction.tex:90` | Choose the seal depth: 5 m design or 8 m test | Person: John and advisors |
| D5 | Same | Chapter is 26 pages; guide suggests about 18 to 31 for its three matching chapters, so trim only if total length requires | Guide Appendix 5 |

## Which version's passages to use

| Passage | Better | Why |
|---|---|---|
| Opening and problem statement | Repo | Overleaf says researchers named $5,000 as "the practical limit"; the record says only "discussed" |
| Background 1.2 | Repo | Overleaf still has red template text |
| Objectives | Repo | Permit caveat; Overleaf fixes an 8 m test that is undecided |
| Approach | Repo, plus Overleaf's reef-site benefit sentence | Overleaf states one-year and fouling benefits as fact |
| Methods and analysis | Overleaf's how-we-ranked example and advisor-meeting method | Verify first: "all three" rated DO, pH and nutrients low is stronger than the interview notes show |
| Stakeholders | Overleaf prose with the repo table | Overleaf explains tensions better; its actor groups differ |
| User stories and use cases | Overleaf | Each story has context and a matching use case; add the repo's recovery use case |
| Diagrams | Repo | Overleaf has template examples |
| Requirements | Overleaf wording with repo test IDs | Overleaf explains standards; its `liu2014` citation for ±0.5 °C (`overleaf/0300-design.tex:473`) is wrong support |

Check with David before merging: five stories against six, "several kilometers" against an unmeasured range, "switched off" against "designed to be", and six-month servicing (one interview section, not all).

## Formatting fixes

| Fix | Where | Guide |
|---|---|---|
| Font is 10 pt: use `\documentclass[12pt]{scu-thesis}` | `latex/0010-master.tex:1` | 12 pt |
| Body is double spaced: `\onehalfspacing` | `latex/scu-thesis.cls:212` | 1.5 |
| Add `\listoftables` | `latex/0010-master.tex:114` | Lists of tables |
| Abstract page has no number; use roman | `latex/scu-thesis.cls:191` | Only title and signature unnumbered |
| Acknowledgments, References, Appendices print as Chapters 10 to 12; move Acknowledgments to front matter, use unnumbered headings and `\appendix` | `0010-master.tex:127`, `1000-`, `1100-`, `1200-*.tex` | Preliminary pages |
| Set `\date`; it defaults to the build day | `0010-master.tex` | Title page |
| Title page lacks advisors and departments; add date lines to signatures | `scu-thesis.cls` | Contents item 1, Appendix 2 |
| Descriptive title, for example naming nearshore reef monitoring | `0010-master.tex:54` | Descriptive title |
| Remove unused `animate` | `0010-master.tex:6` | PDF/A |
| Add access dates and years to web references | `1150-references.bib` | IEEE |
| Fix overfull lines (largest 72 pt) after resizing; check margins by eye | Build log | 1 in margins |

Checked and fine: 1 inch margins set, Times-style font, table captions above and figure captions below in Chapters 1 to 3, Chapter 1 starts at page 1.

**Lengths** (test build, 12 pt, 1.5 spacing): Chapter 1, 7 pages; User Research, 4; Design, 26; Chapters 1 to 9, 62; whole PDF, 110. Body length is inside 50 to 80 only if references and appendices are not counted; ask the advisor. Page layout was not visually proofed beyond the signature page.

**Submission.** The assignment asks for preliminary pages and Chapters 1 and 2. Build with `\includeonly` (front matter, Chapters 1 and 2, references) so unfinished later chapters and placeholders are not graded.

## Decisions the team must make

1. Accept option A for Chapter 2 (team, Navid; check ECEN and GENG rules).
2. MVP, Target and Stretch, then written advisor approval.
3. Repo or Overleaf as the submitted base (recommended: repo, with the Overleaf passages above).
4. Seal depth, 5 m or 8 m.
5. Live deployment route after spring break.
6. Who writes Chapters 1 and 2 (Chapter 1 owner conflicts: John or Isabella).
7. Submit only Chapters 1 and 2, or the whole draft.

## Later-chapter gaps

| Gap | Note |
|---|---|
| Jesuit values | The Markdown draft heading is empty (`08-societal-issues.md:106`); the LaTeX has no such text; Compassion has a placeholder |
| Results, Discussion | Guide wants results against requirements, separate from interpretation; `0500-evaluation.tex` mixes methods and results |
| Accessibility, equity, teamwork reflection | Thin or placeholder |
| Placeholders | Chapters 5, 6, 8 and 9 still print `TEAM INPUT NEEDED` |
| Voice and style | Guide allows "we" and bars personal experience; unify voice after merging and proofread |
| Abstract | Update when results change |
| Figures | Template asks for at least 20; met now |

**Order of work:** decisions 1 to 3, then formatting fixes (they change page counts), Chapter 2, Chapter 1, proofread.
