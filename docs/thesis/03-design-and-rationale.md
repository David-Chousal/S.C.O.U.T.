# Chapter 3: Design and Rationale

> **Summary** — Working draft of thesis chapter 3, Design and Rationale, in the SCU CSEN template structure ([Thesis Outline](../planning/thesis-outline.md)). Status: design environment, mechanical design and the flotation rationale drafted; the rest not started.

**Source material in the repo:** docs/decisions/, docs/hub/decision-log.md, docs/research/systems-decision-matrix.md, docs/engineering/engineering-design-document.md, docs/engineering/buoy-structural/, mechanical/, hardware/, firmware/, docs/engineering/power-budget-update-2026-10-05.md, docs/engineering/shore-station.md, docs/hub/facts.md, docs/planning/ (requirements and benchmarks), docs/research/hawaii-deployment-permitting.md

---

## Design

### Design Environment and Load Definition

**Why it was done.** Every structural, buoyancy and stability check needs the same worst case, or the results cannot be
compared. The environment was fixed once and signed off on 2026-09-08
([Appendix C.1.1](appendix-c-calculations.md#c11-design-environment)).

| Parameter | Survival value | Basis |
|---|---|---|
| Water depth | 2.0 m | Shallowest routine depth, which gives the highest wave orbital velocity at the buoy |
| Wave height / period | 1.2 m / 6 s | Depth-limited (H/d about 0.6, below the 0.78 breaking limit) |
| Current | 0.8 m/s | Reef-flat tidal and wind-driven flow |
| Wind | 22 m/s (about 43 kt) | Strong gale; the buoy is recovered ahead of a forecast hurricane |
| Design pressure | 50.3 kPa | 5 m of seawater, the pressure target for every seal |

**How it changed the design.** These inputs became nine load cases (LC1 to LC9; LC1, slack-mooring catenary tension, remains unresolved because it is blocked on the mooring scope and line weight, so the mooring analysis is not complete) whose governing horizontal case, wave
plus current, is about 330 N on the v5 wedge design. The cases set the wall thickness, the foam requirement, the pad-eye
and bolt sizing and the mooring attachment height (see [Mechanical Design](03-design-and-rationale.md#mechanical-design)).

### Mechanical Design

> **How this section is organised.** Each part gives the **concept** (what was designed), the **context** (why it was
> needed), the **iteration** (what was tried and dropped), the **result** (the numbers) and the **impact** (what the
> analysis changed in the design). The full derivations, inputs and sources are in
> [Appendix C](appendix-c-calculations.md) and the tests in [Appendix D](appendix-d-test-procedures-and-logs.md); only
> the representative results are repeated here. The design changed twice during the project: a six-wedge bolted ring with
> foam and a lead ballast arm (to 2026-10-14), then a single printed float with no foam and no lead. Analyses are marked
> accordingly.

Buoyancy sets everything else, so every mechanical analysis starts from Archimedes' principle:

```
F_b = ρ g V            ρ = 1025 kg/m³ (seawater), g = 9.81 m/s², V = displaced volume
```

Draft is found by integrating the revolved hull profile until the buoyant force equals the buoy's as-deployed weight
([C.4.2](appendix-c-calculations.md#c42-whole-buoy-mass-displacement-and-freeboard-model)).

![Buoy assembly with cable routing, 2026-09-21 (wedge design)](../../assets/diagrams/buoy-assembly-cable-routing-2026-09-21.png)

*Figure 5.1. The assembled wedge-design buoy with cable routing. Representative CAD for the design the loads, buckling
and stability work below were run on. Later float geometry: [Test Assembly 10](../../mechanical/cad/floatation/test-assembly-10.md).*

#### Flotation and Hull Structure

**Concept.** A ring of six bolted, 3D-printed wedges around a central chassis, foam-filled, later replaced by a single
printed float around the electronics housing.

**Context.** The structure had to survive a defined worst case, not a guess. The design environment was fixed on
2026-09-08 for a **2 m** shallow-water survival case: 1.2 m wave height, 6 s period, 0.8 m/s current and 22 m/s wind
([C.1.1](appendix-c-calculations.md#c11-design-environment)). Those inputs gave nine load cases; the governing horizontal
case was wave plus current at about 440 N on v4 and about 330 N on v5, with a 586 N resultant at the shackle for v4
([C.1.3](appendix-c-calculations.md#c13-computed-load-cases-wedge-design-then-recomputed-for-v5)).

**Iteration and result.**

| Step | Analysis | Result | What it changed |
|---|---|---|---|
| Side-load FEA, 300 N, 2026-08-17 (RR-01) | Static stress in Fusion | Minimum safety factor 25.4 against a mark of 4 | The walls were over-built, so they were thinned to 0.095 in (outer) and 0.063 in (sides) |
| Wall check, 2026-09-07 (RR-05) | Hoop stress `σ = pR/t` at 50.3 kPa (5 m) | 4.77 MPa, safety factor 7.3 | Strength was fine, but thin open walls flex on the print bed, so an internal bracing web became mandatory |
| Ring buckling, 2026-09-09 (RR-06) | Curved-panel buckling, with and without foam | Bare wall safety factor 0.2 to 0.7 (fails); foam-backed 3 to 5 (passes) | Foam fill is required before submersion |
| v5 load re-scale and re-check (RR-09, 2026-09-25) | Loads recomputed from v4, then five FEA runs on the v5 geometry | Every v5 load except hydrostatic (50.3 kPa in both) is 10 to 30% lower than v4; the v5 re-check passed with a minimum safety factor of about 3.5 (PETG, unfoamed), apart from artifacts at the stand-in ring | v5 was re-checked on its own geometry, not assumed to be bounded by v4 |
| Freeboard model | Whole-buoy mass and equilibrium | v4: 8.40 kg, draft 2.69 in, margin 4.75:1; v5: about 7.75 kg, draft 2.53 in, margin 3.84:1 | The design was judged over-floated, which allowed the later move to a smaller float |

**Impact.** The analyses took the wedge ring from "strong enough" to "as light as the loads allow", and they exposed the
rule that foam is structural, not optional. That rule, plus the stability result in
[Stability and Self-Righting Ballast](03-design-and-rationale.md#stability-and-self-righting-ballast), is what drove the 2026-10-14 switch to a single printed float. The
printed float (v9, 992 g, 2026-10-16) floats at 2.56 in draft with 3.94 in of freeboard at 2.87 kg total
([C.5.4](appendix-c-calculations.md#c54-printed-float-stability-study-and-tip-explorer-2026-10-14-to-10-16-printed-float)).
The current geometry is Test Assembly 10 (2026-11-11), with eight drag fins and four hanging loops at 45 degrees. It was reported printed and coated with Flex Seal on 2026-12-04; no weight is recorded for it. The damping benefit of the fins has not yet been established ([SCO-309](https://linear.app/scout1/issue/SCO-309)).

#### Chassis, Load Path, and Mooring

**Concept.** A through-bolted 316 stainless pad-eye carries the mooring line load into the structure; the line is
3/8 in three-strand twisted nylon (decisions of 2026-08-29 and 2026-09-08,
[ADR-0004](../decisions/0004-reef-safe-anchoring-and-mooring.md)).

**Context.** The buoy will sit near coral, so the mooring has to be both strong and reef-safe: no chain dragging, a line
whose twisted construction fouls a crossing boat's propeller rather than being cut by it, and an anchor that never touches coral. That is the **permitting-driven** side of the
design, covered in [Legal and Regulatory Compliance](08-societal-issues.md#legal-and-regulatory-compliance).

**Iteration and result.** The pad-eye was chosen over a rigid U-bolt with a backing plate, a clamped cable loop, a bonded
flanged eye, a tapped block and a cross-pin clevis. The mooring load cases LC2 to LC9 were run in FEA (RR-04, 2026-08-29)
and passed with safety factors of 10 to 1450 (ring-contact artifacts aside). The limits matter: the August LC7 run did not apply the overturning moment (it was closed by hand instead), the runs used a McMaster 3076T33 steel ring as a stand-in for the pad-eye, and a dedicated run with the final 316 pad-eye and the LC7 moment is still owed before deployment. The bolt group was hand-checked for the
combined LC9 snap load (the v5 calculation: 450 N vertical load with a 42 N·m moment)
([C.9.11](appendix-c-calculations.md#c911-mooring-bolt-group-check-lc9-with-the-lc7-moment)). The hang-hole version for the
printed float was checked statically in RR-20 (2026-10-30).

**Impact.** The attachment height was also studied, but on the v6 buoy (24 in ballast arm, 2.6 kg of lead), statically only. There, the force needed to knock the buoy down to its peak righting moment (about 21.5 N·m at about 63°) was 604 N at the keel pad-eye, 217 N at a collar 2.5 in below, and 33 N at the stem bottom, against about 21 N of ordinary current drag ([C.9.18](appendix-c-calculations.md#c918-mooring-attachment-height-knockdown-force)). The current printed float has no ballast arm, so these results do not set its attachment position; that choice still needs its own analysis.

#### Electronics Housing, Sensor Pod, and Sealing

**Concept.** The housing and pod are printed in PETG with the heat-set inserts pressed in from the bottom. The sensor pod uses a static face seal. The electronics housing is one-time-use: it is sealed with epoxy and coated with Flex Seal (confirmed 2026-11-20). It was first designed with a purchased O-ring face seal, and the iteration below records that history.

**Context.** A leak ends a deployment, and the target is 5 m (50.3 kPa). Early 3D-printed rings and PLA parts were
porous along layer lines, so purchased off-the-shelf rings were chosen and the groove was sized from the ring:
`squeeze = (CS − groove depth)/CS` for 20 to 30%, and gland fill near 75%
([C.6.1](appendix-c-calculations.md#c61-o-ring-face-seal-sizing)). The 5 m target is less than the 8 m maximum deployment depth, and the test protocol calls for a pressure test at 8 m equivalent; the team has not yet settled which depth the seals must meet.

**Iteration.** The seal took several rounds. A pod run with a TPU-printed ring failed after about a week (RR-07); three
coupon runs failed in October (RR-12 slightly damp, RR-14 leaked, RR-15 flooded) because the flange flexed between bolts
and the 4.76 mm ring did not match a groove cut for 2.62 mm; the fourth matched the groove to the ring (RR-16). Pressing
the inserts from the bottom and printing in PETG then **passed 24 hours** in fresh water (RR-18, 2026-10-21), at negligible depth and without the sensor. That test did **not** validate the 5 m pressure target.

**Result.** The electronics housing is fixed at **4.4 in inside diameter by 5 in tall** (2026-10-08) from a packing
budget of real component dimensions
([C.6.3](appendix-c-calculations.md#c63-packing-budgets)), and the sensor pod's dry chamber was enlarged to Ø52 mm or more
because the probe's mounting ears span 44 mm. The pod wall (2.0 mm) has a closed-form safety factor of about 4.7 at 5 m,
not yet FEA-validated. The first cap-and-gland test on the housing (RR-23, Stage 1) **failed**: the housing
took on water (+595 g). The redesigned v2 cap then passed a 4-day soak (reported by John on 2026-11-09, [SCO-296](https://linear.app/scout1/issue/SCO-296);
numbers and test record are still to be filed). The O-ring seal on the electronics housing was then replaced by the epoxy seal, which has not been validated at the 5 m target.

**Impact.** The test series moved the seal from "a ring in a groove" to a **joint** problem: flange stiffness, ring fit
and print material mattered more than the ring itself ([D.7](appendix-d-test-procedures-and-logs.md#d7-lessons-from-the-test-program)).
It also changed the process: every test now states its pass mark before it runs.

![Electronics housing flange on the chassis, 2026-10-06](../../mechanical/cad/electronics-housing/electronics-housing-flange-on-chassis-2026-10-06.jpg)

*Figure 5.2. The electronics housing flange on the chassis (CAD). Representative of the seal geometry the groove sizing
and tests above refer to.*

#### Stability and Self-Righting Ballast

**Concept.** A hydrostatic solver computes the righting arm (GZ) from the STEP geometry, to check the buoy returns
upright from any angle ([C.5](appendix-c-calculations.md#c5-stability)).

**Context.** The buoy cannot be tended, so it must recover by itself from a wave roll or a capsize. The target was
self-righting from any angle, set in requirement R-18.

**Iteration and result.** The v5 wedge buoy had a very high small-angle stability (GM about 7 to 9.6 in) but was **stable
inverted** at large angle (RR-11, 2026-09-29), so a capsize would not recover. A lead ballast arm on the v6 caps fixed that
and was sized from lead mass against depth
([C.9.17](appendix-c-calculations.md#c917-sizing-the-ballast-lead-against-depth)). The permitting review had listed lead as a possible
objection ([Legal and Regulatory Compliance](08-societal-issues.md#legal-and-regulatory-compliance)), so on 2026-10-14 the design moved to a printed float that rights itself
without ballast. Its study gave the figures in the table below.

| Quantity | v8 (1154 g float) | v9 (992 g float) |
|---|---|---|
| Total mass | 3.03 kg | 2.87 kg |
| Draft / freeboard | 2.70 / 3.80 in | 2.56 / 3.94 in |
| GM | 1.43 in | 1.47 in |
| Max righting arm | 41 mm at 75° | 40 mm at about 70° |

![Righting-arm (GZ) curve for the printed float](../../mechanical/simulations/buoy-stability/printed-float-tip-explorer/gz-curve.png)

*Figure 5.3. Righting-arm curve of the printed float. Representative of the stability analysis; the interactive heel
explorer is [`printed-float-tip-explorer.html`](../../mechanical/simulations/buoy-stability/printed-float-tip-explorer/printed-float-tip-explorer.html).*

**Impact.** The float self-rights, but the margin near inverted is thin (GZ about 1 mm at 178° for v8), and the hull
shape, not the mass, drives it. A physical tilt test of the regular buoy body on 2026-11-06 (RR-29) **passed
qualitatively**: it righted itself unaided. The angles, number of releases and water conditions were not recorded, and the
calculator was not re-run for the current geometry, so R-18 is not yet fully closed.

### Electrical and Power Design

_Placeholder: Figure: Electrical schematic_

_Placeholder: Table: Daily energy budget by subsystem_


#### Schematic and Sensor Interfaces


#### Power Chain and Energy Budget

### Firmware

_Placeholder: Figure: Firmware state diagram_


#### State Machine, Drivers, and Scheduling


#### Low-Power Sleep and Fault Recovery

### Communications and Shore Station

#### LoRa Link Budget and Regulatory Compliance


#### Packet and Protocol Design


#### Shore Station and Data Backend

### Data Analytics and Dashboard

_Draft here._

### Subsystem and Interdisciplinary Integration

_Placeholder: Figure: Subsystem interface diagram_

### Concept of Operations

_Placeholder: Figure: Concept of operations_

## Use Case Overview

_Draft here._

## Use Case Descriptions

_Draft here._

## Use Case Diagrams

_Draft here._

## Class Diagram

_Draft here._

## Sequence Diagram

_Draft here._

## State Diagram

_Draft here._

## Component Diagram

### System-Level Architecture

_Placeholder: Figure: System-level block diagram_

## Functional Requirements

### System Requirements and Specifications

_Placeholder: Table: Requirements, specifications, and verification methods_

## Non-functional Requirements

_Draft here._

## Rationale

### Concept Generation

_Draft here._

### Trade Studies and Selected Concept

_Placeholder: Table: Decision matrix for the flotation concept_


#### Microcontroller and Radio


#### Power System


#### Flotation and Hull

**Concept and context.** The first concept was a ring of six bolted printed wedges, foam-filled, with a lead ballast arm.
The bolted variant (heat-set inserts and bolts) was chosen over the snap-and-keyhole Master V3 and an outer octagon, and
a damaged wedge can be replaced in the field.

**Iteration.** Analysis killed the concept in two steps. The buoy was found to be stable upside down (RR-11, 2026-09-29),
which needed a lead arm, and the thin walls needed foam to survive 5 m (RR-06). Lead is a possible permit objection and
foam sourcing was put on hold, so on 2026-10-14 to 10-16 the team moved to **a single printed float with no ballast, foam or
lead**. A mushroom-shaped float was also studied (2026-10-18 to 10-19, candidate N03: about 2.61 kg, 4.80 in draft, GM
2.29 in) but its two stability results are not yet reconciled.

**Result and impact.** In the v9 model the printed float is lighter (2.87 kg modeled total against about 7.75 kg for v5) and self-rights in the stability study. The current geometry (Test Assembly 10), reported printed and coated on 2026-12-04, has no recorded weight and has not been re-analyzed for stability, and R-18 is still open. The design also removes the
foam and lead supply questions. Calculations and results: [Flotation and Hull Structure](03-design-and-rationale.md#flotation-and-hull-structure)
and [Stability and Self-Righting Ballast](03-design-and-rationale.md#stability-and-self-righting-ballast).

**Mooring and anchoring** ([ADR-0004](../decisions/0004-reef-safe-anchoring-and-mooring.md), 2026-08-17). A marked site
connects directly by line; an unmarked site gets one mushroom anchor placed next to, never on, coral. On 2026-10-16 the team chose to connect to a structure that already has authorization. For the spring break test, decided on 2026-12-22, the buoy instead hangs from a team member's boat with no seafloor contact. The mooring route for the rest of the live deployment is not yet decided.

#### Sensing Payload
