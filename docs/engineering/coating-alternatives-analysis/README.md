# Prototype Coating Alternatives Analysis (Weighted Matrix)

> **Summary** — A weighted alternatives matrix for the waterproof coating on the S.C.O.U.T. printed floats
> (prototype dock and boat tests of one to two months): seven options, eight criteria, rank-order-centroid weights,
> an independent blind scoring from a fixed rubric, and a sensitivity check. **Status: in progress. The evidence is
> incomplete and the result does not pick a winner.** Built 2026-11-02 with John Ryan Myrdal for the thesis
> alternatives analysis ([SCO-149](https://linear.app/scout1/issue/SCO-149), [SCO-207](https://linear.app/scout1/issue/SCO-207))
> and the coating choice ([SCO-246](https://linear.app/scout1/issue/SCO-246)). Resume here.
>
> Part of [`docs/engineering/`](..). Tracking issue: [SCO-295](https://linear.app/scout1/issue/SCO-295). Data: [`scores.csv`](scores.csv). Re-run: [`compute_totals.py`](compute_totals.py).

---

## Current state (2026-12-31)

**The prototype is coated with Flex Seal, which this matrix did not score.** The provisional pick was LeakSeal
(2026-10-31). Flex Seal was bought on 2026-11-06 as the closest product in stock, and John confirmed it as the final
coating for this prototype on 2026-12-28 ([decision log](../../hub/decision-log.md)). It is not rated for continuous
submersion and is untested for reef safety. A float with two layers is in salt water until 2027-01-17
([RR-34](../../../mechanical/test/rr-34-kaneohe-slip-float-2026-12-20.md)); no 2-week coupon soak result is on record.

The scoring below is unchanged. If it is finished for the thesis, Flex Seal needs a row.

## How to resume

1. **Get the missing data sheets** (list in [Missing evidence](#missing-evidence)). Home Depot and Rust-Oleum block automated
   fetches (HTTP 403), so open them in a browser and save the PDFs or paste the text.
2. **Rescore only the cells marked "no evidence"** in [`scores.csv`](scores.csv) using the [rubric](#rubric-fixed-before-scoring),
   citing the document for each change.
3. Run `python3 compute_totals.py` for totals, weighting sensitivity and the robustness check.
4. Compare with the 2-week sanded-coupon soak that [SCO-246](https://linear.app/scout1/issue/SCO-246) already requires.
5. When the assignment arrives, turn this into the thesis alternatives analysis (see [Thesis use](#thesis-use)).

## Decision and scope

**Decision:** which waterproof coating to put on the printed PETG floats (mushroom 702 g, regular 1148 g) for dock and
boat tests lasting one to two months, hung by rope through the floatation holes in salt water. This is not the year-long
deployment coating or the antifouling choice.

**Already logged:** the provisional pick is Rust-Oleum Stops Rust LeakSeal Black spray, one thick coat over sanded PETG
([decision log, 2026-10-31](../../hub/decision-log.md)). It was provisional until a sanded coupon survived a 2-week soak; Flex Seal replaced it on 2026-11-06.

## Alternatives

| Label | Alternative | Product (link) | Note |
|---|---|---|---|
| A | LeakSeal flexible rubber spray | [Rust-Oleum Stops Rust LeakSeal Black, 15 oz](https://www.homedepot.com/p/Rust-Oleum-Stops-Rust-15-oz-LeakSeal-Black-Flexible-Rubber-Coating-Spray-Paint-351903/312887769) | Provisional pick of 2026-10-31, replaced by Flex Seal |
| B | Marine topside paint | [Rust-Oleum Marine topside paint, 1 qt](https://homedepot.com/p/Rust-Oleum-Marine-1-qt-Gloss-White-Topside-Paint-206999/100130040) | Above the waterline only |
| C | Marine spar varnish | [Rust-Oleum Marine spar varnish, 1 qt](https://homedepot.com/p/Rust-Oleum-Marine-1-qt-Clear-Gloss-Spar-Varnish-Coatings-207008/202520882) | Above the waterline only |
| D | Clear coat spray | [Stops Rust Protective Enamel gloss crystal clear, 12 oz](https://www.homedepot.com/p/questions/Rust-Oleum-Stops-Rust-12-oz-Protective-Enamel-Gloss-Crystal-Clear-Spray-Paint-7701830/100176222/2) | Home Depot support says it will not adhere to plastic |
| E | Plastic primer spray | [Rust-Oleum Specialty Plastic Primer, 12 oz](https://homedepot.com/p/Rust-Oleum-Specialty-12-oz-Plastic-Primer-Spray-6-Pack-209460/202058455) | Primer only |
| F | Primer then clear coat | E, then D | Scored as a two-step system |
| H | Do Nothing | Uncoated sanded PETG | Baseline required by the assignment rubric; added 2026-11-02 |
| G | Industrial bottom paint | [Sea Hawk Smart Solution](https://defender.com/en_us/sea-hawk-smart-solution-antifouling-paint) | Copper-free, biocide-containing; specialty order. Stands in for "another industrial buoy solution"; swap if another product is meant |

Not used: Interlux [Trilux 33 aerosol](https://defender.com/en_us/interlux-trilux-33-aerosol-antifouling-paint) and
[Micron](https://defender.com/en_us/interlux-micron-66-antifouling-bottom-paint) were found but not scored; their biocides were
not checked against the reef-safe rule ([ADR-0004](../../decisions/0004-reef-safe-anchoring-and-mooring.md)).

## Criteria and weights

Weights use the **rank-order centroid** method: rank the criteria by what a failure costs, then
weight = (1/n) × Σ from the rank to n of 1/k. It is standard and reproducible, so the weights are not picked by feel.
The ranking was set before any scoring. **Reef safety was moved from rank 4 to rank 2 at John's request** (his
reasoning: it must carry a higher weight).

| Rank | Criterion | Weight (%) | Why it ranks here |
|---|---|---|---|
| C1 | Waterproofing when submerged | 34 | A leak ruins the test; the coating's whole job |
| C2 | Reef safety | 22 | Debris or leachate in a sanctuary during tests; the team's reef-safe principle (ADR-0004) |
| C3 | Seals layer lines and seams | 15 | Printed PETG is porous along layer lines |
| C4 | PETG adhesion and solvent compatibility | 11 | Delamination exposes the porous print |
| C5 | Flexibility and abrasion | 8 | Rope harness at the holes, dock handling |
| C6 | Application (thickness, cure time, ease) | 5 | Schedule only; coating goes on before Nov 13 |
| C7 | Added mass | 3 | Measurable and recordable; the floats are light |
| C8 | Cost | 2 | Tens of dollars against the project budget |

Considered and not scored: availability (screen: buyable by Nov 6), safety and ventilation (screen: all are solvent
products, the hazard form requires ventilated work), reparability (low priority).

## Rubric (fixed before scoring)

Score each criterion 1 to 5 (5 best). **If the documents do not address it, score 2 and write "no evidence", identically for
every option.** Facts from a related product version, a retailer listing or a review are allowed but must be named as such.
Systems (F): waterproofing and flexibility = lower of the components; reef safety = worse; seams = sum of film builds;
adhesion = the layer touching the plastic if topcoats are accepted; application = all steps; mass and cost = sum.

| Criterion | 5 | 4 | 3 | 2 | 1 |
|---|---|---|---|---|---|
| C1 Waterproofing | Rated for continuous immersion, months or more | Rated for immersion or underwater use (shorter, intermittent, bottom paint) | Documented waterproof or watertight film, no immersion rating | Water-resistant only, or no evidence | States not for immersion, or not below the waterline |
| C2 Reef safety | Free of biocides and metals, no aquatic hazard on the safety data sheet | No biocide or metals and no aquatic hazard stated | No biocide listed, data sheet silent on aquatic hazard | No evidence, or solvent/resin aquatic hazard stated | Intentional biocide, copper or metals, or very toxic to aquatic life |
| C3 Seams (film build) | High-build or filler, 4+ mils per coat | High-build or 2 to 4 mils per coat | Standard, about 1 to 2 mils | Under 1 mil, or no evidence | Thin or not meant to build |
| C4 PETG adhesion | Lists PETG or bonds to printed plastic | Bonds to or prepares plastic generally | General substrates, with a sanding or primer route | No plastic mentioned, or no evidence | States it will not adhere to plastic |
| C5 Flexibility | Flexible film plus abrasion statement | Documented flexible film | Tough or abrasion-resistant film | No statement | Brittle or hard only |
| C6 Application | One spray product, touch and recoat within 1 h, dry in 24 h, no primer | Spray with one short wait | Needs a primer or 24 h+ recoat, or brush with short cure | Brush with long cure, specialty, or no evidence | Specialist or multi-day cure with mixing |
| C7 Added mass (total dry film) | 2 mils or less | Over 2 to 4 | Over 4 to 8 | Over 8, or no evidence | Over 12 |
| C8 Cost, two floats once | Under $15 | $15 to 30 | Over $30 to 60 | Over $60 to 120, or no price | Over $120 |

## Evidence (fact sheets given to the scorer)

The scorer saw only these labelled facts, without brand names or any hint of the current pick.

| Label | Facts and source type |
|---|---|
| A | **Related brush-on version, maker data sheet** ([Rust-Oleum Canada RLS-09](https://www.rustoleum.ca/-/media/DigitalEncyclopedia/Documents/RustoleumCA/TDS/2023-tds-update/LeakSeal/RLS09-LeakSeal-Flexible-Rubber-SealantTDS-Canada.pdf), 946 mL can; the spray's own sheet was not found): rubberized, high-build, water-tight flexible seal; suitable for metal, aluminum, galvanized metal, PVC, concrete, masonry, asphalt roofing, vinyl siding, fiberglass; **"not intended for water immersion"**; 2 to 4 mils dry film per coat, several light coats better than one heavy; touch 15 to 30 min, recoat 30 to 60 min, dry 24 h; VOC under 550 g/L; xylene solvent. **Spray safety data sheet (2023)** ([search result](https://www.rustoleum.com/MSDS/techdocs/nz/SDS/en/279229.pdf)): lists ethylbenzene, n-heptane, titanium dioxide, with flammability, aspiration, suspected-carcinogen and organ hazard codes; no aquatic code seen in the excerpt. Retailer listings: PVC and uPVC among surfaces. No price found. |
| B | **Maker data sheet** ([TDS](https://www.rustoleum.com/-/media/CBB8CD1D958D464F93F444C21669D03A.pdf), seen via search): oil-based alkyd, above the waterline only, do not use below it; about 100 sq ft per quart; bare steel needs a metal primer. Retailer case price $52.29 for two quarts (another color). No dry film, recoat, VOC or aquatic data found. |
| C | **Retailer and maker listing:** protects boat exteriors from salt, UV, mildew; flexible top coat; above the waterline; brush-applied; coverage 75 to 150 sq ft; touch 2 h; recoat guideline about 8 h (a reviewer needed about 30 h); about $20 to $27 per quart at third-party retailers. No dry film, VOC or aquatic data found. |
| D | **Home Depot support** (Q&A page above): suitable for metal, wood, fiberglass; will not properly adhere to glass or plastic; protects against rust, corrosion, tarnish, chipping; a matching base can be topcoated within 1 h or after 48 h. **Third-party listings:** dry 240 min, recoat 1 h, about 12 sq ft per can, VOC listed as 0 and as 606 g/L, about $14. No immersion statement, no aquatic data. |
| E | **Maker data sheet** (SPC-26, via search): modified alkyd; prepares plastic for topcoating with any of the maker's finishes; bonds directly to plastic; hard-to-paint surfaces. **Third party:** bare rigid plastic only. Retailer: recoat 30 min; Proposition 65 warning. Primer only; no immersion statement; no single-can price. |
| F | The system E then D. |
| G | **Maker data sheet** ([Sea Hawk Smart Solution, 2018](https://defender.ca/assets/pdf/sea-hawk/smartsolution_tech_data.pdf)): metal-free, copper-free, biocide-containing ablative bottom paint for below the waterline; slick film in salt water; 3.78 mils dry per coat, 3 coats recommended; 63% volume solids; VOC 328 g/L; touch 2 h at 73 F, minimum recoat 6 h, launch 12 h; substrates: fiberglass, wood, aluminum (epoxy primer), steel (as a system), previously painted; plastics not mentioned. **Third-party listing:** 2.9% of a metal-free biocide ([Pettit bulletin](https://www.pettitpaint.com/media/4774/pettit-paint-econea-copper-free-biocide_technical-bulletin.pdf), a competitor's marketing). Quarts and pints from marine suppliers; no price found. |

## Independent scoring

Scored by a separate reviewer from the fact sheets and rubric above, with no knowledge of the current pick or the weights.
The full table, with the scorer's reasons condensed:

| Option | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 |
|---|---|---|---|---|---|---|---|---|
| A | 1 (related data sheet: not for immersion) | 3 (no biocide, no aquatic code seen; TiO2 listed) | 4 (high-build, 2 to 4 mils) | 3 (PVC, fiberglass listed; no plastics claim) | 4 (flexible; no abrasion statement) | 4 (touch 15 to 30 min, recoat 30 to 60 min; several coats; spray sheet not found) | 3 (2 to 4 mils, several coats) | 2 (no price) |
| B | 1 (not below the waterline) | 2 (no evidence) | 2 (no evidence) | 2 (no plastic mentioned) | 3 (hard, durable) | 2 (no evidence) | 2 (no evidence) | 3 (case price only) |
| C | 2 (above the waterline only) | 2 (no evidence) | 2 (no evidence) | 2 (no plastic mentioned) | 4 (flexible top coat) | 3 (brush, touch 2 h, recoat about 8 h) | 2 (no evidence) | 4 (about $20 to $27) |
| D | 2 (no evidence) | 2 (no evidence) | 2 (no evidence) | 1 (will not adhere to plastic) | 3 (chip protection) | 4 (spray, recoat 1 h) | 2 (no evidence) | 5 (about $14; one can assumed) |
| E | 2 (primer only) | 2 (no evidence) | 2 (no evidence) | 4 (bonds directly to plastic) | 2 (no evidence) | 4 (spray, recoat 30 min) | 2 (no evidence) | 2 (no price) |
| F | 2 (lower of E, D) | 2 (worse of E, D) | 2 (no build stated) | 4 (E touches the plastic) | 2 (lower of E, D) | 3 (two products) | 2 (no evidence) | 2 (E price missing) |
| G | 4 (below the waterline) | 1 (contains a biocide) | 4 (3.78 mils per coat) | 3 (general substrates; plastics not mentioned) | 2 (no evidence) | 3 (3 coats, recoat 6 h) | 2 (about 11.3 mils over 3 coats) | 2 (no price) |

**H (Do Nothing) was scored afterward by John's session, not blind**, from repo evidence: C1 1 (a low-quality PETG print leaked in RR-03; printed parts are porous along layer lines, decision log 2026-08-17), C2 2 (no evidence: filament safety data sheet not collected), C3 1 (no film), C4 5 (no coating to fail), C5 2 (no evidence), C6 5, C7 5, C8 5.

The scorer's judgment calls to recheck: A on C4, C6 and C7; B on C5; C on C1 (the facts say "above the waterline," not a ban
below it); B on C8 (case price only); D on C8 (one can assumed).

## Results

Totals out of 5 under four weightings, with H (Do Nothing) included (reproduce with `compute_totals.py`):

| Weighting | Ranking |
|---|---|
| Main: reef safety ranked 2nd | G 2.92, A 2.58, E 2.32, F 2.27, C 2.25, H 2.14, D 2.13, B 1.76 |
| Reef safety ranked 1st | A 2.82, G 2.56, E 2.32, F 2.27, H 2.26, C 2.25, D 2.13, B 1.88 |
| Rank-sum weights, reef safety 2nd | A 2.89, G 2.81, H 2.53, E 2.44, C 2.36, F 2.36, D 2.22, B 1.92 |
| Equal weights | H 3.25, A 3.00, then C, D, G tied 2.62, E 2.50, F 2.38, B 2.12 |

Under equal weights Do Nothing ranks first because cost and added mass count as much as waterproofing; that contradicts the coating's purpose, so equal weights are not a fair test here.

**Robustness to missing evidence:** letting every "no evidence" cell be anything from 1 to 4 (20,000 draws, main weights),
the first place goes to G 36%, E 27%, F 23%, D 12%, C 2%, A 0%, B 0%, H 0%. A never wins because it has few missing cells and a
documented low immersion score.

**Reading:** the matrix does not confirm the provisional LeakSeal pick. G leads when reef safety is ranked second; A leads
under the other three weightings. Both leaders carry a documented problem: A is "not intended for water immersion," G contains
a biocide by design (and is a specialty order that fails the same-day availability screen). The 2-week coupon soak decides.

## Decision (John, 2026-11-02, individual assignment)

**Selected: A, LeakSeal Black spray**, one thick coat over sanded PETG, the option already chosen provisionally. It ranks second
under the main weighting (2.58, behind G 2.92) and first when reef safety is ranked first and under rank-sum weights. G is excluded as
a feasibility judgment, not a score: it contains a biocide (conflicts with the reef-safe principle, ADR-0004) and is a specialty order
that cannot be on hand for the Nov 9 to 13 coating window. Do Nothing fails the purpose (leaks, porous layer lines). The decision
stays provisional until the 2-week sanded-coupon soak in SCO-246; fallback is E then D (plastic primer plus clear coat). The
assignment deliverable (Word file with the one-page matrix and the rationale paragraph) is built from this decision.
**Limit to state in the write-up:** if the filament safety data sheet shows no aquatic hazard, Do Nothing's C2 rises to 4 and its
total reaches 2.58, level with A; it still fails C1 and C3.

## Bias check (read this before reusing earlier versions)

An earlier version of this matrix, built before this rubric, scored A too generously: submersion 3 (instead of 1 or 2), seam
sealing 3 (assumed), adhesion 3 (unproven), flexibility 5 (maker claim only) and it added criteria (seam sealing, flexibility)
that favor rubber coatings. John asked for a version completely free of that bias. The earlier numbers were **discarded**; the
procedure here is: fix the rubric first, use documented facts only, give "no evidence" the same score everywhere, have an
independent reviewer score from anonymized fact sheets, and test the result against other weightings and missing-data
assumptions. LeakSeal winning again would have been acceptable; it did not win under the main weighting.

## Missing evidence

Open these in a browser (the sites block automated access) and save or paste them. Rescore the affected cells only.

- LeakSeal **spray** (15 oz, product 266784) technical data sheet and safety data sheet, to replace the brush-version sheet
  for A (immersion, substrates, film build, aquatic hazard).
- Rust-Oleum Specialty Plastic Primer technical data sheet SPC-26 and the safety data sheet (D, E, F: substrates, film, recoat, aquatic).
- Rust-Oleum Marine Spar Varnish technical data sheet MAR-01 (C: dry film, VOC, recoat).
- Rust-Oleum Stops Rust Protective Enamel clear technical data sheet SRT-35 and safety data sheet (D: recoat, coverage, VOC, aquatic).
- Rust-Oleum Marine topside paint technical data sheet and safety data sheet (B: dry film, VOC, aquatic).
- Single-can or single-quart prices at Home Depot for B, C, D, E (cost), and the Sea Hawk Smart Solution price and its safety data sheet (G).
- Whether G is the product John means by "another industrial buoy solution for bottom paint."

## Thesis use

For the thesis alternatives analysis, this file gives: the decision and scope, the alternatives, the criteria and the
weighting method with its rationale, the scoring rubric, the evidence, the scores, the sensitivity analysis, and a
documented bias check. The template John pasted had four criteria columns and three alternative rows; this matrix extends it
to eight criteria and seven alternatives. Trim to the criteria and alternatives the assignment asks for, keeping the
method and the evidence table.

## Related records

[SCO-246](https://linear.app/scout1/issue/SCO-246) (coating choice), [SCO-247](https://linear.app/scout1/issue/SCO-247)
(apply and cure), the 2026-10-31 decision-log row, [RR-19](../../../mechanical/test/rr-19-petg-water-absorption-soak-2026-10-21.md)
(PETG absorption soak), and the [source registry](../../hub/research/sources.md) entries for the data sheets used.
