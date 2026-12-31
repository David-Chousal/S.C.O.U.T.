# Test — Buoyancy, Structural, Pressure & Submersion Records

Buoyancy, waterline, structural (FEA), pressure, and submersion test records for the buoy
structure.

**Owner:** GE lead (field & mechanical)

## Contents

**Start with the [risk-reduction register](risk-reduction-register.md)**: every prototype and
risk-reduction test, run and planned, with its benchmark and result in one table.

**Current:** [RR-34](rr-34-kaneohe-slip-float-2026-12-20.md), a coated empty float in salt water at
Kaneohe Yacht Club from 2026-12-20 to 2027-01-17. Nothing is measured yet.

**Test records follow the [Test Record Template](../../docs/engineering/test-record-template.md).** The
28 `rr-NN-*.md` files here are the standard-format records. RR-25, 26, 28 and 31 to 33 are electronics
tests and live in [`hardware/test/`](../../hardware/test/). The
[2026-11-02 session log](../../docs/engineering/test-session-log-2026-11-02.md) ties RR-20 to RR-23
together, and float buoyancy runs are charted in
[`float-displacement/`](../simulations/buoy-stability/float-displacement/README.md).

The table below lists the older narrative write-ups that the standard records link to. Most cover the
earlier foam-filled wedge buoy.

| Record | Date | Summary |
|---|---|---|
| [`petg-water-absorption-soak-plan-2026-10-21.md`](petg-water-absorption-soak-plan-2026-10-21.md) | 2026-10-21 | Plan to weigh raw, uncoated PETG before and after a 24 hr soak, fresh then ~35 ppt salt water, with coupons as a control. **Not yet run** (RR-19, [SCO-219](https://linear.app/scout1/issue/SCO-219)) |
| [`sensor-housing-oring-coupon-2026-10-01.md`](sensor-housing-oring-coupon-2026-10-01.md) | 2026-10-01 | Short sensor-housing coupon to test the face seal with a purchased 3/16 in plumbing O-ring, groove sized for 25% squeeze. Runs 1 to 3 leaked or flooded; the run 4 body (matched groove) has no result on record (RR-12, RR-14 to RR-16, [SCO-108](https://linear.app/scout1/issue/SCO-108)) |
| [`buoy-assembly-2026-10-06.md`](buoy-assembly-2026-10-06.md) | 2026-10-06 | Build record, not a test: new wedge-buoy bottom sections, inside seams glued with Gorilla Glue and taped to cure |
| [`wedge-drop-test-2026-09-25.md`](wedge-drop-test-2026-09-25.md) | 2026-09-25 | One printed v5 wedge dropped, no deformation. One sample, informal |
| [`wedge-bottom-split-print-2026-09-23.md`](wedge-bottom-split-print-2026-09-23.md) | 2026-09-23 | Medium Prusa failed, running on a filament workaround. Lean v5 wedge bottom split into two parts, and half 1 started on a Prusa Mini. **2026-09-24: Mini prints failed repeatedly** (bed adhesion, Z calibration). The larger printer printed wedges well after a PTFE-tube feed fix ([SCO-111](https://linear.app/scout1/issue/SCO-111)) |
| [`sensor-housing-petg-pass-2026-10-21.md`](sensor-housing-petg-pass-2026-10-21.md) | 2026-10-21 | Turbidity pod, PETG print with heat-set inserts pressed from the bottom: dry after 24 hr in fresh water, no sensor, negligible depth. **Pass.** Salt water, pressure and the electronics clamp still untested ([SCO-91](https://linear.app/scout1/issue/SCO-91), [SCO-108](https://linear.app/scout1/issue/SCO-108)) |
| [`sensor-housing-tpu-oring-failure-2026-09-12.md`](sensor-housing-tpu-oring-failure-2026-09-12.md) | 2026-09-12 | Extended (~1 week) submersion of the turbidity sensor-housing prototype, sealed with a TPU-printed O-ring (shortcut, not the specified AS568-137). **Fail** — water got in, though the poor ring held out most water for most of the week first. Decision: no further housing submersion tests until a real, purchased O-ring is on hand ([SCO-106](https://linear.app/scout1/issue/SCO-106)) |
| [`wedge-ring-buckling-check-2026-09-09.md`](wedge-ring-buckling-check-2026-09-09.md) | 2026-09-09 | Closed-form external-pressure buckling of the v5 wedge ring. **Bare** 0.095 in wall: `SF` ≈ 0.2–0.7 (fails). **Foam-backed:** `SF` ≈ 3–5. Confirms and quantifies "foam in before submersion". The epoxied 6-wedge ring is stiffer again — the confirming FEA is [SCO-71](https://linear.app/scout1/issue/SCO-71) / [SCO-73](https://linear.app/scout1/issue/SCO-73) |
| [`wedge-wall-thickness-structural-check-2026-09-07.md`](wedge-wall-thickness-structural-check-2026-09-07.md) | 2026-09-07 | Closed-form check of the v5 thinned wedge walls (outer 0.095 in / sides 0.063 in, 5.5 in height). **Both accepted on stress** — the six wedges form an epoxied closed monocoque ring (60° each, epoxied seams, foamed after ring assembly). Internal bracing web mandatory (DFM). The epoxied ring is the primary structure; foam is required backing against local/asymmetric loads, mandatory before submersion pending an assembly-level ring-buckling FEA (now quantified closed-form, see the row above). Impact ([SCO-71](https://linear.app/scout1/issue/SCO-71)) still to check |
| [`fea-mooring-load-cases.md`](fea-mooring-load-cases.md) | 2026-08-29 | **Tracker + results for LC2–LC9 + service** (all run 2026-08-29). Load, min SF, displacement, verdict per case + report links. **Buoy structure passes every case** (SF 10–1450); LC6/LC9 low-SF spots confirmed as stand-in-ring contact artifacts. Final 316 pad-eye re-run deferred |
| [`fea-mooring-lc2-vertical-uplift-2026-08-29.md`](fea-mooring-lc2-vertical-uplift-2026-08-29.md) | 2026-08-29 | LC2 detailed summary — 322 N vertical uplift, min SF 7.53, 0.012 mm. The LC3–LC9 reports are HTML-only; their results are in the tracker |
| [`waterproofing-submersion-test-2026-08-24.md`](waterproofing-submersion-test-2026-08-24.md) | 2026-08-24 | Bench submersion test, 3 articles: PLA sensor housing + TPU O-ring passed (~30 hr, dry); PETG print (low quality) and the electronics housing both failed |
| [`print-weight-verification-2026-08-24.md`](print-weight-verification-2026-08-24.md) | 2026-08-24 | Full slicer weigh-in of all five current bolted-v4 floatation parts. Retires the shared calibration factor; flags an unreconciled ~31% Wedge weight discrepancy against the 2026-08-21 measurement |
| [`fea-floatation-side-load-2026-08-17.md`](fea-floatation-side-load-2026-08-17.md) | 2026-08-17 | First FEA pass: floatation wedges + bottom caps under a 300 N side load. Min safety factor 25.4 |

Each record is a Markdown summary (key results, methodology, caveats) linking to the full
native report export. The native export is the source of record for anything not summarized —
open it directly for full contact/mesh/result detail per component.

## Native report format

FEA studies run in **Autodesk Fusion** are exported as a self-contained interactive HTML
report (Fusion's built-in "Studies Report"). Per
[CONVENTIONS.md → File formats](../../docs/CONVENTIONS.md#file-formats), CAD and schematics
keep both a native source and a neutral export; there is no separate native Fusion study file
committed here (the design's native source is the shared Onshape/Fusion document — see
[`mechanical/cad/README.md`](../cad/README.md#native-source)), so the HTML report itself is
the committed artifact, paired with a Markdown summary for diffability and quick reading.

## What's not yet covered

For the current printed float:

- **Pressure:** no record of a sealed housing held at 5 m of water, the design depth
  ([SCO-177](https://linear.app/scout1/issue/SCO-177)).
- **Housing seal:** the last recorded test flooded
  ([RR-23](rr-23-housing-cap-and-gland-seal-tests-2026-11-01.md)). The small-chamber retest
  ([RR-27](rr-27-small-chamber-face-seal-test-2026-11-03.md)) has no result on record.
- **Measured waterline** of the loaded buoy, and a tilt test with recorded angles.
- **Impact:** the drop test on record is one wedge of the earlier design. An impact analysis with and
  without fins is planned ([SCO-335](https://linear.app/scout1/issue/SCO-335)).
- **Integrated run:** electronics sealed in a floating buoy
  ([SCO-182](https://linear.app/scout1/issue/SCO-182)).

### Earlier wedge design

Load cases LC2 to LC9 plus a service case were run on 2026-08-29
([`fea-mooring-load-cases.md`](fea-mooring-load-cases.md), loads from the
[Force Budget](../../docs/engineering/buoy-structural/force-budget.md)). The structure passed every case
(min SF 10–1450). LC6 and LC9 show min SF 1.5–1.7 at the `3076T33` stand-in ring's contact interface,
examined and confirmed as a mesh/contact artifact. No re-run on a final 316 pad-eye is on record.

**SF ≥ 4 was a study-only check**, not a derived requirement.
[SCO-71](https://linear.app/scout1/issue/SCO-71) was closed on 2026-09-25 on the v5 FEA margins plus a
single-wedge [drop test](wedge-drop-test-2026-09-25.md), without deriving a formal target. Since
2026-08-18 the aim has been impact survivability at controlled cost, not a higher static safety factor
([why](../cad/floatation/README.md#cross-section-fit-test-print-and-a-validation-target-pivot--2026-08-18)).

### Stress plots for slides

The HTML reports embed their result plots, which slides cannot use directly. Two of them are
extracted to `assets/diagrams/` (von Mises stress, resized to 1600 px wide):

| Plot | Run | Result |
|---|---|---|
| [`fea-floatation-side-load-von-mises-2026-08-17.png`](../../assets/diagrams/fea-floatation-side-load-von-mises-2026-08-17.png) | [RR-01](rr-01-flotation-side-load-fea-2026-08-17.md), 300 N side load | Min SF 25.4, peak 0.786 MPa |
| [`fea-hang-hole-single-644n-von-mises-2026-10-30.png`](../../assets/diagrams/fea-hang-hole-single-644n-von-mises-2026-10-30.png) | [RR-20](rr-20-hang-hole-fea-2026-10-30.md), 644 N on one hang hole | SF about 12.4, peak 1.615 MPa |

**Caveats for both plots.** Both studies used Fusion's stock ABS (yield 20 MPa) as a stand-in
for the printed PETG, and neither had a mesh convergence run. Read the safety factors as
"comfortably above the SF ≥ 4 bar", not as validated margins, and carry that wording onto any
slide that shows them.
