# Electronics Housing

CAD models for the sealed electronics bay enclosure (MCU, battery, radio, logger).

## Current state (2026-12-31)

| Item | Current |
|---|---|
| Closure | **Static O-ring face seal, openable** to exchange the SD card and cells (John, 2026-12-28, correcting a 2026-11-20 entry that said epoxy). The epoxied, one-time-use part is the [turbidity pod](../sensor-housing/README.md) |
| O-ring size | **To confirm** ([SCO-137](https://linear.app/scout1/issue/SCO-137)). AS568-247 (4.609 in ID × 0.139 in) was chosen on 2026-10-16; the ring that flooded in RR-23 was measured on 2026-11-03 as 5-5/8 in ID × 5-7/8 in OD |
| Inside size | 4.4 in diameter × 5 in tall (2026-10-08). The Fusion cavity is 4.2 in; check it against the print |
| Glands | One PG11 per cable, rated 4 to 10 mm (2026-12-01). Sideways glands were decided on 2026-10-30, but the newest cap has vertical ones; which stands is not recorded |
| Newest CAD | [SMA-bulkhead cap](#sma-cap-and-electronics-stack-cad-2026-11-13), 2026-11-13, and the [DFM Assembly 3 drawings](#drawings--dfm-assembly-3-drawn-2026-10-28), 2026-10-28. No STEP of the matching full-size body is in the repo |
| Inside layout | Option C, three stacked discs: [`packaging/`](packaging/README.md) |
| Seal evidence | The last recorded test **flooded** through the cap face seal; the glands stayed dry ([RR-23](../../test/rr-23-housing-cap-and-gland-seal-tests-2026-11-01.md)). John then called for higher gyroid infill, more bolts and a greased ring. Later housings were reported watertight on 2026-12-02, with no test record |
| Depth | Seals are designed and tested to 5 m (2026-12-31); no 5 m record is filed ([SCO-177](https://linear.app/scout1/issue/SCO-177)) |

Everything below is the dated engineering record. Sections on the end cap, the AS568-043 clamp and the
chassis flange describe earlier housings.

## Components

"Superseded" parts are kept as iteration history. Newer files are listed in their dated sections below.

| File | Role | Status |
|---|---|---|
| [`electronics-housing-clamp-v2-body.step`](electronics-housing-clamp-v2-body.step) | Sealing clamp body ("Clamp 2 AS568-043") — carries the AS568-043 static face-seal groove and the 6-bolt pattern, bolts **outside** the seal boundary. Baseline from 2026-09-02 | Superseded 2026-10-16 |
| [`electronics-housing-clamp-v2-lid.step`](electronics-housing-clamp-v2-lid.step) | Mating lid, with the engraved identifying marking on its top face (wording recorded below, decided 2026-09-08). No bolt clearance holes as exported | Superseded 2026-10-16 |
| [`electronics-housing-engraved.step`](electronics-housing-engraved.step) | Electronics housing with the **FCC ID label engraved** (`Contains FCC ID: 2ASEORFM95C`, required by the RFM95C modular grant), exported from Onshape 2026-10-16 — engraved before the final print ([SCO-103](https://linear.app/scout1/issue/SCO-103)). Engraving is tessellated geometry, not a text string; position and depth were not checked against the file | Label required on the final housing; re-cut it if the body changes |
| [`electronics-housing-o-ring.step`](electronics-housing-o-ring.step) | O-ring seal, modeled directly | Reference |
| [`electronics-housing-body.step`](electronics-housing-body.step) | Chassis cylinder body ("Full Print Body Upper") — **superseded 2026-09-02**, dimensioned for the end-cap scheme | Iteration |
| [`electronics-housing-endcap-no-port.step`](electronics-housing-endcap-no-port.step) | End cap that slides into and seals the chassis cylinder ("Top-Bottom No Port") — **superseded 2026-09-02** | Iteration |
| [`electronics-housing-top-fitting.step`](electronics-housing-top-fitting.step) | Waterproof top fitting ("Body Upper") — **printed and physically tested**, validated heat-set insert M4 fastening and lid fit. **Superseded 2026-09-02** as the sealing design, but its heat-set-insert result still stands | Iteration |
| [`electronics-housing-tpu-ring.step`](electronics-housing-tpu-ring.step) | TPU-printed O-ring experiment — closed out by the [2026-08-17 O-ring decision](../../../docs/hub/decision-log.md) (off-the-shelf rings) | Iteration |

John Ryan has also considered **printed injection molds** to batch-cast O-rings in-house rather
than sourcing off-the-shelf — not pursued, and the
[2026-08-17 decision](../../../docs/hub/decision-log.md) went the other way, but it stays a live
option consistent with the project's in-house-additive approach (see
[floatation → Manufacturing approach](../floatation/README.md)).

## SMA cap and electronics stack CAD, 2026-11-13

From Test Assembly 10 in Fusion ([SCO-162](https://linear.app/scout1/issue/SCO-162)).

| File | What it is |
|---|---|
| [`electronics-housing-cap-sma-bulkhead-2026-11-13.step`](electronics-housing-cap-sma-bulkhead-2026-11-13.step) | The Test Assembly 10 electronics cap with an **SMA bulkhead hole**: Ø6.5 mm through, at (0, −42) mm from the cap centre, with a Ø13 × 5 mm spot-face on the underside for the nut. Seal the outside with the marine sealant already chosen. The whip stands straight up from the cap top |
| [`packaging/electronics-stack-option-c-2026-11-13.step`](packaging/electronics-stack-option-c-2026-11-13.step) | The stackable electronics harness that slides into the housing, batteries on the bottom. See [packaging](packaging/README.md#cad-2026-11-13) |

**Unverified:** the SMA hole size and nut size are assumed (1/4-36 bulkhead), not read from the Adafruit 851 datasheet.
The cap keeps its three PG11 gland holes and its ten Ø4.5 mm bolt holes (the size corrected on 2026-11-02; physical fit
of the holes is still unchecked). A cell cradle under the cap was tried and dropped (journal 2026-11-13). Cell venting
and relief are not in this export.

**Differences from earlier caps, recorded so they are not missed:**

- **Vertical PG11 holes.** In this export the three PG11 bores run straight up through the cap (Test Assembly 10,
  [`test-assembly-10.md`](../floatation/test-assembly-10.md)), not sideways from a raised gland deck as decided on
  2026-10-30 ([`electronics-housing-cap-sideways-glands-2026-10-30.step`](electronics-housing-cap-sideways-glands-2026-10-30.step)).
  Whether Test Assembly 10 deliberately supersedes that decision is not recorded.
- **Thin gland wall.** The wall at each PG11 bore is about 1.27 mm, below the 3 to 4 mm target of
  [RR-24](../../test/rr-24-gland-fit-coupon-2026-11-02.md), whose result is Partial. The nut can bottom out on the thread
  if the wall is too thin. Not yet resolved.

## Current seal — large AS568-247 O-ring, 2026-10-16

> The face seal is current; the ring size in this section is **not confirmed**. See
> [Current state](#current-state-2026-12-31).

The electronics housing seals with an **AS568-247** O-ring (ID 4.609 in x CS 0.139 in, 117.07 x 3.53 mm) on the
flange-style housing, now fixed at 4.4 in ID x 5 in tall ([SCO-49](https://linear.app/scout1/issue/SCO-49)). Lid
bolt clearance holes are cut ([SCO-107](https://linear.app/scout1/issue/SCO-107) Done 2026-10-16). Where the history
sits: the first-pass flange sizing is in [Flange-style housing](#flange-style-housing-first-pass-sizing-2026-09-28-not-yet-in-cad);
the AS568-043 clamp ring is in [Static face-seal clamp](#static-face-seal-clamp--2026-09-02) and is superseded for this housing.
The AS568-247 dimensions came from a secondary size chart; confirm against a supplier table
([SCO-137](https://linear.app/scout1/issue/SCO-137)). The sensor pod keeps its own, separate ring and groove.

## Superseded assembly — end cap into cylinder

- [`electronics-housing-body.step`](electronics-housing-body.step) — 3D-printed chassis
  cylinder body ("Full Print Body Upper")
- [`electronics-housing-endcap-no-port.step`](electronics-housing-endcap-no-port.step) — end
  cap that slides into and seals the chassis cylinder ("Top-Bottom No Port")
- [`electronics-housing-top-fitting.step`](electronics-housing-top-fitting.step) — the
  **waterproof top fitting** ("Body Upper"). **Printed and physically tested**: validated
  heat-set insert M4 fastening and lid fit.
- [`electronics-housing-tpu-ring.step`](electronics-housing-tpu-ring.step) — a **TPU-printed
  O-ring experiment**. John Ryan has also considered **printed injection molds** to batch-cast
  his own O-rings in-house, rather than sourcing off-the-shelf — not yet pursued, but a live
  option consistent with the project's in-house-additive manufacturing approach (see
  [floatation → Manufacturing approach](../floatation/README.md)).
- [`electronics-housing-o-ring.step`](electronics-housing-o-ring.step) — the housing's O-ring
  seal, modeled directly (as opposed to the TPU-print experiment above).
- [`electronics-housing-clamp-v2-body.step`](electronics-housing-clamp-v2-body.step) — **the
  2026-09-02 sealing clamp body** ("Clamp 2 AS568-043", 2026-09-02). Carries the AS568-043 static
  face-seal groove and the 6-bolt pattern, with the bolts moved **outside** the seal boundary.
  See [below](#static-face-seal-clamp--2026-09-02).
- [`electronics-housing-clamp-v2-lid.step`](electronics-housing-clamp-v2-lid.step) — **the
  mating lid** for that clamp, carrying John Ryan's engraved identifying marking on its top
  face.

## Assembly

**Superseded 2026-09-02** by the face-seal clamp, and kept here as the record of what was
actually built and tested. The end cap slid into the printed chassis cylinder and was secured with
**heat-set insert M4 bolts and washers**, waterproofed by **rubber sealing washers** at the bolt
joints — every fastener passing through the sealed boundary, which is exactly the arrangement
the design panel review flagged and the clamp replaces.

**Not yet built to this spec.** The [2026-08-24 submersion test](../../test/waterproofing-submersion-test-2026-08-24.md)
tested a physical electronics housing with **no rubber sealing washers at the bolt joints** —
bare bolt-into-cavity contact — and it failed with significant water ingress, as expected for
that build. This confirms the gap rather than the design: the documented spec above hasn't
actually been validated yet, only a version without it.

**Not final:** this cap has a shackle/connection point in place of a cable entry. The
final design replaces that with a **cable gland** (matches the cable-entry method already
specified in [`mechanical/README.md`](../../README.md#design-baseline)) — this STEP is a
placeholder for that geometry, not the build spec.

Dimensions are still TBD for CAD purposes, but a first-pass packing analysis
(2026-08-25) gives a recommended target — see
[Electronics Housing Packing Budget](../../../docs/engineering/electronics-housing-packing-budget.md)
and [`docs/hub/facts.md`](../../../docs/hub/facts.md#build-platform-settled--see-adr-0001).
Recommended: **~⌀100 mm × 110–130 mm internal**, fitting inside the existing ~4" PVC reference
with margin. Two things that packing analysis flags as still open and relevant to CAD:

- **The Adafruit PID 6106 charger/boost board's real dimensions aren't known yet** — the packing
  budget uses an assumed 51 × 25 × 10 mm footprint. Confirm against the physical part once
  [SCO-88](https://linear.app/scout1/issue/SCO-88) lands before committing internal mounting
  geometry to it.
- **Antenna routing isn't decided** — an internal wire whip (no housing penetration, needs
  routing space) vs. a uFL+SMA bulkhead connector (a housing penetration, a new waterproofing
  interface not modeled in the current O-ring/cable-gland design). This changes the endcap
  design, not just internal layout.

## Static face-seal clamp — 2026-09-02

> **Superseded for this housing on 2026-10-16** by the larger flange-style housing. The open items at the
> end of this section went with it.

**Change (John Ryan).** The electronics housing's sealing joint was reworked into a **static
face seal**, applying the same approach already taken on the
[sensor pod](../sensor-housing/README.md#face-seal-remodel--2026-08-29) two weeks earlier. Three
things changed together:

- **Fasteners moved outside the O-ring boundary.** The 6 bolts now sit on a **Ø104.14 mm bolt
  circle**, radially **~6.2 mm outboard of the groove OD** (Ø91.69 mm). Every fastener is
  therefore outside the sealed region rather than piercing it. This is a direct fix for the
  **[design panel review](../../../docs/engineering/reviews/buoy-preliminary-design-panel-review-2026-08.md)**
  finding that "fasteners currently sit inside the O-ring boundary, turning every one into a
  potential leak path" — tracked on
  [SCO-68](https://linear.app/scout1/issue/SCO-68). It also means the bolt joints no longer
  need the rubber sealing washers that the older
  [bolt-through design](#superseded-assembly--end-cap-into-cylinder) depends on, and whose absence is what the
  [2026-08-24 submersion test](../../test/waterproofing-submersion-test-2026-08-24.md)
  article failed on.
- **Groove dimensions aligned to a standard O-ring.** The groove is cut for an **AS568-043**
  ring (1/16" series, 0.070" / 1.78 mm cross-section) rather than to an arbitrary size — see
  the numbers below.
- **Reinforced, fully-contacting seal faces.** The land outboard and inboard of the groove is
  designed to **bottom out metal-to-metal (PETG-to-PETG)** at full assembly, so O-ring squeeze
  is set by the geometry and not by fastener torque, and the flange is stiff enough that
  bolt-to-bolt bowing does not locally relieve the compression. Same reasoning as the sensor
  pod remodel.

**Geometry (read from the STEP, confirm against the drawing).**

| Feature | Value |
|---|---|
| Clamp body height | 118.11 mm (4.650") |
| Body OD | Ø114.30 mm (4.500"), from z 6.35 mm upward |
| Bottom spigot | Ø101.60 mm (4.000") × 6.35 mm tall, 45° flare out to the body OD |
| Top bore | Ø78.74 mm (3.100"), z 107.95 → 118.11 mm, with a 45° relief at Ø86.36 mm |
| Seal face | the z = 118.11 mm top face |
| Face-seal groove | ID Ø86.87 mm / OD Ø91.69 mm → **2.413 mm wide × 1.372 mm deep** |
| Bolt pattern | 6 × Ø5.588 mm (0.220") blind holes, **7.62 mm deep**, on a **Ø104.14 mm** bolt circle, 60° apart |
| Lid | Ø114.30 mm × 6.35 mm (0.250") thick, 45° × 0.635 mm top-edge chamfer |
| Lid marking | engraved **1.27 mm (0.050") deep** into the top face, four lines |

**The O-ring check passes.** Against the AS568-043 cross-section (1.78 mm):

- **Squeeze** = (1.78 − 1.372) / 1.78 = **22.9 %** — inside the 15–30 % band for a static face
  seal.
- **Gland fill** = ring area 2.49 mm² / groove area 3.31 mm² = **75 %** — inside the usual
  60–85 % band, leaving room for thermal expansion and compression set.

So "aligned dimensions with standard o ring" checks out on the two numbers that matter. What is
**not** yet confirmed is the ring's *diameter* fit: the groove ID is Ø86.87 mm, and the
AS568-043 free ID needs to sit between that and the groove OD (Ø91.69 mm) so internal pressure
seats the ring against the outer groove wall. Verify against a supplier table before ordering,
and pick the elastomer while you're there — [SCO-106](https://linear.app/scout1/issue/SCO-106).

**Printed, and it needs a reprint.** John printed this revision and found **slight O-ring
tolerance issues** — reprint pending. The specific dimension at fault is not yet recorded here;
capture it on the reprint so the groove numbers above can be corrected rather than re-guessed
— [SCO-105](https://linear.app/scout1/issue/SCO-105).

**Identifying marking.** The lid's top face carries engraved identifying language (four lines,
1.27 mm deep). The STEP stores it as tessellated glyph geometry, not as a text string, so the
exact wording is not recoverable from the file — **recorded here so a future print can be
reproduced from the repo alone** (decided 2026-09-08, [SCO-107](https://linear.app/scout1/issue/SCO-107)):

```
S.C.O.U.T.
SCU Senior Design 2026–2027
+1 808-745-0769
IR · JRM · DCC
```

(project name · program + academic year · a contact phone number · the three team members'
initials — Isabella Rodriguez, John Ryan Myrdal, David Chousal Cantu). Re-cut the glyphs to
match if the exported geometry differs.

**Still open on this part:**

- **The lid has no clearance holes** for the clamp's 6-bolt pattern as exported. Either the
  pattern has not been cut through it yet, or the lid is meant to be retained some other way —
  confirm before printing the pair together ([SCO-107](https://linear.app/scout1/issue/SCO-107)).
- **Reconciling the rest of the folder to this baseline.** The clamp is now the declared
  sealing design, but [`electronics-housing-body.step`](electronics-housing-body.step) is still
  dimensioned for the superseded end-cap scheme and does not mate to it. Tracked as an
  acceptance criterion on [SCO-68](https://linear.app/scout1/issue/SCO-68).
- **Bolt/insert spec** for the 6 blind Ø5.588 × 7.62 mm holes — those dimensions read as
  heat-set-insert bores rather than tapped or clearance holes, but the insert size is not
  recorded ([SCO-107](https://linear.app/scout1/issue/SCO-107)).
- **No submersion data on this design yet** — the only test on record is the 2026-08-24 run on
  the superseded end-cap article. Re-test tracked on
  [SCO-108](https://linear.app/scout1/issue/SCO-108).
- The housing's overall internal sizing is still governed by
  [SCO-49](https://linear.app/scout1/issue/SCO-49) and the
  [packing budget](../../../docs/engineering/electronics-housing-packing-budget.md); this clamp
  sits at the Ø101.6 mm (4") reference, consistent with that analysis.

## Flange-style housing: first-pass sizing, 2026-09-28 (not yet in CAD)

> **History.** Sized for the earlier wedge buoy's chassis, which the printed float does not have.

**Why:** the static face-seal clamp above has an inward top collar, which narrows the opening to
Ø78.74 mm (3.10 in). The two-board zone of the harness needs ~Ø83 mm, so a pre-assembled sled
won't go in. Moving the face seal onto an **outward flange that sits on the chassis top face**
opens the full bore. The flange and lid also become the **chassis top closure**, so the separate
chassis cap (89.8 g) is removed. Decided 2026-09-28/29 ([SCO-128](https://linear.app/scout1/issue/SCO-128),
[SCO-49](https://linear.app/scout1/issue/SCO-49), [SCO-68](https://linear.app/scout1/issue/SCO-68)).

| Feature | in | mm | Basis |
|---|---|---|---|
| Tube OD | 4.375 | 111.13 | 0.088 in clearance per side in the Ø4.550 in chassis bore (bore measured from the v4 chassis STEP) |
| Tube ID = top opening | 4.000 | 101.60 | The harness needs Ø3.27 in |
| Wall | 0.1875 | 4.76 | External-pressure buckling `p_cr = E/(4(1−ν²))·(t/R)³` = 411 kPa vs 50.3 kPa → SF ≈ 8.2 (chassis assumed flooded) |
| Body length below flange | 4.625 | 117.48 | Usable interior Ø4.000 × 4.4375 in |
| Floor | 0.1875 | 4.76 | Clamped flat plate `σ = 0.75·p·(r/t)²` = 4.3 MPa → SF ≈ 8 |
| Flange and lid | 0.250 thick, Ø5.750 | 6.35, Ø146.05 | Flush with the chassis OD; lid σ 2.4–4.0 MPa |
| O-ring | **AS568-247** (ID 4.609 × CS 0.139) | 117.07 × 3.53 | ⚠️ Confirm against a supplier table ([SCO-137](https://linear.app/scout1/issue/SCO-137)) |
| Groove | ID 4.609 / OD 4.803, 0.194 wide × 0.104 deep | 117.07 / 122.00, 4.93 × 2.65 | 25% squeeze / 75% fill (`parker-ord5700`). The groove ID equals the ring ID so external pressure seats the ring on the inner wall |
| Bolts | 6 × Ø0.220 on a Ø5.250 circle | 6 × Ø5.59 on Ø133.35 | 0.114 in land to the groove, 0.140 in edge margin |
| Estimated mass (shell only) | ~385 g (330–490) | — | PETG, print-settings effective density |

**Open:** the flange-to-chassis joint needs its own seal (second face groove on the flange
underside, seating on the 0.600 in chassis top face) if the chassis must stay dry; the bolts can
run lid → flange → chassis inserts so one bolt set clamps both seals. Final contents come from
[SCO-70](https://linear.app/scout1/issue/SCO-70). Earlier variant, not chosen: the same seal
inside a Ø114.30 body (tube OD Ø110) fits within the chassis bore but pushes the flange to ~Ø155 mm.

**Native source:** see [`mechanical/cad/README.md`](../README.md#native-source) — one Onshape
document covers the whole project, not a separate one per subsystem.

## Larger flange housing on the chassis lip — 2026-10-06 (drawing in repo, STEP not yet)

> **History.** Drawn for the earlier wedge buoy's chassis and replaced by the 2026-10-28 drawings below.
> The PG11 gland numbers in this section still apply.

![Housing flange on the chassis, curved cable interface on the lid](electronics-housing-flange-on-chassis-2026-10-06.jpg)

John's description of the updated housing, from his CAD screenshot. The drawing is committed
(below); the STEP is not yet.

- **Static O-ring face seal goes over the lip of the chassis.** The flange sits on top of the
  chassis rather than the housing sliding into it.
- **The whole housing is larger** than the 2026-09-02 clamp. Dimensions: see the drawing below.
- **Curved cable-penetration interface on top of the lid**, with room for cable glands.
  - **Gland size decided 2026-10-29 (John): PG11** for all electronics-housing cable penetrators,
    from lab stock. Thread Ø18.6 mm, lid through hole Ø19.0 mm per gland; cable OD ≈4–10 mm for the PG11 glands specified 2026-12-01 (the sensor cables are 4 to 4.5 mm; lab-stock glands were nominally 5–10 mm, so check each against its stamped range before use; confirm against the
    stock datasheet before cutting). Gland count and positions are set by the lid layout
    ([SCO-250](https://linear.app/scout1/issue/SCO-250), [SCO-162](https://linear.app/scout1/issue/SCO-162)).
  - **Lid design numbers for a PG11 (nominal, from the standard PG thread; confirm against the stock
    gland before cutting):** through hole **Ø19.0 mm** (thread Ø18.6 mm, pitch 1.5 mm; print ~Ø18.6
    and ream to 19.0); flat spot-face **≥ Ø25 mm** on both sides of each hole (the lid is curved, a
    gland and its seal need a flat seat); **≥ 30 mm centre-to-centre** and ≥ 15 mm from any wall or
    boss edge for the wrench; **wall at the gland 3–4 mm** (gland body thread is ~8–9 mm and the
    lock nut takes ~4–5 mm, so the grip range is only ~2–4 mm; under ~2 mm the nut bottoms out on
    the thread, over ~5 mm it will not engage). Use the gland's flat seal washer, tighten
    finger-plus-quarter turn on printed PETG (it creeps), and add a metal washer under the nut.
  - **Same numbers in inches:** thread Ø0.732 in (pitch 0.059 in); through hole **Ø0.748 in**
    (a 3/4 in drill, 0.750 in, also works); spot-face **≥ Ø1.00 in**; wall at the gland
    **0.12–0.16 in**; ≥ 1.20 in centre-to-centre; ≥ 0.60 in from any wall or boss edge.
- **Gland interior radius and orientation point the cables to the side**, which leaves vertical
  room above the housing for a possible solar panel.
  - **Decided 2026-10-30 (John): glands point sideways from a raised gland deck on the cap, not
    straight up.** The deck is one piece with the cap (no extra seal), each gland sits on a flat
    facet, and each cable gets a drip loop and a bend of about 6× its outer diameter or more (a
    rule of thumb, check against the cable datasheets). Vertical glands were rejected: they sit in
    standing water on a buoy and the cable has to turn toward the pod below anyway. Open check: the
    2026-10-28 drawing's 1.13 in (28.7 mm) deck leaves about 14 mm from a centred gland to each
    edge, borderline against the ≥ 15 mm wrench rule above.
  - **Cap STEP uploaded 2026-10-30:**
    [`electronics-housing-cap-sideways-glands-2026-10-30.step`](electronics-housing-cap-sideways-glands-2026-10-30.step)
    (one solid, `Body1`, exported from Fusion in inches). A scan of its cylinders finds **three
    Ø0.748 in (19.0 mm) holes**, matching the PG11 through hole above, and a Ø7.0 in outer diameter.
    Gland positions, facet flatness and the real deck height were **not** checked (no CAD kernel
    here), so confirm them in Fusion. John is printing it 2026-10-30; print result not recorded.

### Drawing — DFM Assembly 2 (drawn 2026-10-06, scale 1:3, size B, inches)

[`electronics-housing-flange-dfm-assembly-2-drawing-2026-10-06.pdf`](electronics-housing-flange-dfm-assembly-2-drawing-2026-10-06.pdf)
— one sheet, top, front and bottom views plus an isometric. Drawn by John Myrdal. The DWG NO
and REV fields are blank, so this is **not a released drawing**.

Read directly from the drawing, unambiguous:

| Item | Value |
|---|---|
| Flange OD | Ø6 in |
| Overall height (flange top to tube bottom) | 6.2 in |
| Tube length below the flange | 5 in |
| Bolt holes | 8, spaced 45° apart |
| Hole diameters | Ø0.13 in and Ø0.22 in (bottom view) |

Other labels on the sheet, checked against the cylinder faces in
[`full-buoy-assembly-v7.step`](../full-buoy-assembly-v7.step) (units are inches; I compared v7 with
v6 to isolate the new housing). This is a geometry match, not John's statement of what each is:

| Drawing label | In the v7 STEP | What it is |
|---|---|---|
| Ø6 | Cylinder, r 3.0 | Flange OD |
| Ø5 | Cylinder, r 2.5 | A Ø5 cylindrical feature, so **not a bolt circle** (bolt holes are not cylinders at that radius); the feature is not identified |
| Ø4.5 | Cylinders, r 2.25 and r 2.258 | Tube OD, with a mating bore about 0.016 in larger per side |
| R2 | Cylinder, r 2.0 | The curved cable-penetration surface on the lid |
| Ø.22 and Ø.13 | Cylinders, r 0.11 and r 0.067 | The two bolt-hole sizes (0.067 gives Ø0.134, drawn as Ø.13) |
| Ø5.5, Ø4.75, Ø4.45 | No matching cylinder | Not found; likely arcs, a groove modelled another way, or the chassis lip |
| 5.5, 5.25, 2.02, 143.13° | Not tested | Linear and angular dimensions; position not assigned |

The drawing is John's complete drawing of this housing, so nothing further is expected from him.
Where the table says "not identified" or "not found", the repo does not say what the feature is.

Relevance: this is the revision SCO-49 (final dimensions) and SCO-53 (lid for cable glands) wait
on. Gland count and placement are still to be confirmed against it. Still missing from the drawing:
wall thickness, internal envelope, ring size and gland count.

## Drawings — DFM Assembly 3 (drawn 2026-10-28)

Updated housing and cap drawings from John (size B, scale 1:3, inches; DWG NO and REV blank, so not
released). They supersede the DFM Assembly 2 sheet above for the public site.

- [`electronics-housing-dfm-assembly-3-drawing-2026-10-28.pdf`](electronics-housing-dfm-assembly-3-drawing-2026-10-28.pdf) — flange Ø7.25 in, tube length 5.35 in, flange bolt pattern with the 5 × 72° and 10 × 36° callouts.
- [`electronics-housing-cap-dfm-assembly-3-drawing-2026-10-28.pdf`](electronics-housing-cap-dfm-assembly-3-drawing-2026-10-28.pdf) — cap Ø6.99 in, 1.13 in raised cable-gland deck.

Dimensions are read off the sheets; no STEP yet. The Ø6 flange in the 2026-10-06 table above is
now Ø7.25 in on this revision.

## Gland test pegs (2026-11-02)

For the cap and gland seal tests ([RR-23](../../test/rr-23-housing-cap-and-gland-seal-tests-2026-11-01.md),
[SCO-294](https://linear.app/scout1/issue/SCO-294)), John printed three pegs that stand in for cable
in the PG11 glands (the glands are the lab-stock PG11 type recorded in
[`facts.md`](../../../docs/hub/facts.md)).

| Item | Value |
|---|---|
| File | [`gland-peg-test-2026-11-02.step`](gland-peg-test-2026-11-02.step) (inches) |
| Shaft | Ø6.35 mm (0.250 in), 19.05 mm long, inside the PG11 cable range (4 to 10 mm for the glands specified 2026-12-01; lab-stock glands nominally 5 to 10 mm, check the stamped range) |
| Head | Ø10.16 mm (0.400 in), 6.35 mm tall, 1.27 mm 45° chamfers top and bottom; overall length 25.4 mm |
| Print | PETG, 2 walls, 15% infill, with a handle (the STEP shows the head only) |
| Photo | [pegs clamped in the three glands, 2026-11-02](../../test/housing-glands-with-pegs-2026-11-02-01.jpg); fit is good in all three |
| Use | Pushed in from the outside through the gland's diaphragm hole, then clamped by the gland nut |
| Limit | A rigid peg is not a cable: a pass shows the cap and gland body seal, not the gland on cable (Stage 2 of RR-23) |

## Cap v2: corrected through-holes and an extended cable outlet (2026-11-02)

New cap CAD after the first printed cap's bolt holes were too narrow
([RR-22](../../test/rr-22-housing-cap-assembly-and-gland-fit-2026-11-01.md),
[SCO-293](https://linear.app/scout1/issue/SCO-293)). **Not printed yet:** John is waiting for the
[RR-23](../../test/rr-23-housing-cap-and-gland-seal-tests-2026-11-01.md) dunk on the first cap, to see
whether other changes are needed.

| Item | First cap (2026-10-30) | Cap v2 ([`electronics-housing-cap-fixed-2026-11-02.step`](electronics-housing-cap-fixed-2026-11-02.step)) |
|---|---|---|
| Ten small cylindrical faces (bolt through-holes) | Ø3.40 mm (0.134 in) | Ø4.50 mm (0.177 in), read from the STEP |
| Three PG11 gland holes | Ø19.0 mm | Ø19.0 mm, unchanged |
| Cable outlet cavity | Standard gland deck | Extended triangular cavity on top: larger cable bend radius, less wear and crimping (John's description; not measured here) |

The housing uses M4 heat-set inserts (logged above), and the cap has 10 bolts. The first cap's 3.40 mm
holes were M3-size, too small for M4; 4.50 mm is the usual M4 clearance. One large cylindrical
face also changed from Ø5.0 in to Ø6.0 in between the two files; check that is intended.

## Gland fit coupons (logged 2026-11-02)

Before the cap print John printed several small PG11 fit coupons (flat plate, three PG11-size holes, a raised border
and a recessed gland section) to check room to tighten the nuts and that the wall allowed a solid thread clamp. After a
test or two the wall in the gland section was thinned for more thread contact. The numbers were not recorded; see
[RR-24](../../test/rr-24-gland-fit-coupon-2026-11-02.md) and the [photo](../../test/gland-fit-coupon-2026-11-02-01.jpg).


## Small test chamber for face-seal testing (2026-11-03)

After the [RR-23](../../test/rr-23-housing-cap-and-gland-seal-tests-2026-11-01.md) flood through the cap face seal, John
Ryan made a cut-down housing and cap to test the face seal alone, using less plastic per print. The cable outlet is
removed and the chamber is smaller. Exported from CAD on 2026-11-03; renamed from `Electronics Housing.step` and
`Electronics Cap.step`.

| File | Role |
|---|---|
| [`electronics-housing-small-test-chamber-body-2026-11-03.step`](electronics-housing-small-test-chamber-body-2026-11-03.step) | Test body with the face-seal groove |
| [`electronics-housing-small-test-chamber-cap-2026-11-03.step`](electronics-housing-small-test-chamber-cap-2026-11-03.step) | Matching plain-circle cap, 10 bolt holes |

Read from the STEP files (inches); overall chamber height and print settings are Not recorded.

| Feature | Value |
|---|---|
| Groove ID / OD | 5.625 / 5.975 in (142.9 / 151.8 mm), width 0.175 in |
| Groove depth | 0.094 in (2.39 mm) |
| Cap outer diameter | 7.0 in (uniform circle) |
| Cap bolt holes | 10 at Ø0.177 in (4.5 mm), bolt circle Ø6.4 in |
| Body outer diameter | about 7.5 in |

The groove matches the 5-5/8 in ID by 5-7/8 in OD ring John measured, not the AS568-247 logged above (conflict in
[facts.md](../../../docs/hub/facts.md)). Use grease on the ring. The test itself still needs its
[test record](../../../docs/engineering/test-record-template.md) with the pass mark written first.
