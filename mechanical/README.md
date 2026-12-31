# Mechanical — Buoy Structure & Marine Design

CAD models, enclosure drawings, simulations and test records for the S.C.O.U.T. buoy body.

> **Status (2026-12-31):** the buoy body is a **one-piece printed PETG float**, current CAD
> [Test Assembly 10](cad/floatation/test-assembly-10.md), with no foam, no ballast stem and no solar
> panel. A finned float was reported printed and coated on 2026-12-04. A coated, empty float has been in
> salt water at Kaneohe Yacht Club since 2026-12-20 for a four-week soak
> ([RR-34](test/rr-34-kaneohe-slip-float-2026-12-20.md)); nothing has been measured yet.
> The foam-filled bolted-wedge buoy is an earlier design; see [Earlier design](#earlier-design-foam-filled-wedge-buoy).

**Owner:** GE lead (field & mechanical)

## Design baseline

| Element | Current design |
|---|---|
| Float | One printed PETG part around the electronics housing: 9.79 in across, 7.48 in tall from keel to loop top, 8 fins, 4 hanging loops. Buoyancy comes from sealed printed infill, not foam ([Test Assembly 10](cad/floatation/test-assembly-10.md)) |
| Draft and stability | Solver: draft 2.89 in, GM 1.24 in, using a carried-over centre of gravity and without the fins and loops. Not checked against a weighed buoy |
| Electronics housing | 4.4 in inside diameter × 5 in tall, closed by a **static O-ring face seal** so it can be opened for the SD card and cells ([details](cad/electronics-housing/README.md)). O-ring size still to confirm |
| Turbidity pod | Printed in PETG, potted with epoxy and **one-time-use**, with no O-ring. The Grove sensor board sits inside it ([details](cad/sensor-housing/README.md)) |
| Cable entry | One PG11 gland per sensor cable in the housing cap, rated 4 to 10 mm. Cables run through the float and out the bottom |
| Coating | **Flex Seal** for this prototype. It is not rated for continuous submersion. The biofouling choice for a long deployment is separate: Sea Hawk Smart Solution, copper-free ([research](../docs/research/biofouling-antifouling-coatings.md#decision)) |
| Hardware | 316 stainless, with 3M 5200 sealant over exposed bolt heads and joints |
| Mooring | V1 hangs from a dock or boat line on the float's loops, with no anchor ([procedure](../docs/engineering/dock-hung-test-rig-procedure.md)). A moored deployment follows [ADR-0004](../docs/decisions/0004-reef-safe-anchoring-and-mooring.md); its attachment point on this float is open |
| Depth | Deployment at 2 to 5 m; seals designed and tested to 5 m (decided 2026-12-31) |

## Requirements

The structure must be waterproof, storm resistant, biofouling resistant, serviceable, and
reef-safe, with long-term mooring stability and minimal reef disturbance. Pass marks are in the
[Requirements Test Matrix](../docs/engineering/requirements-test-matrix.md).

## Test evidence so far

| Question | Evidence | State |
|---|---|---|
| Does the float stay dry for weeks? | [RR-34](test/rr-34-kaneohe-slip-float-2026-12-20.md), ends 2027-01-17 | Running, not opened or weighed |
| Does it right itself? | [RR-29](test/rr-29-self-righting-tilt-regular-buoy-2026-11-06.md), regular buoy body | Pass, angles not recorded |
| Do the hanging holes hold? | [RR-20](test/rr-20-hang-hole-fea-2026-10-30.md), FEA | Pass (analysis only) |
| Does the housing seal? | [RR-23](test/rr-23-housing-cap-and-gland-seal-tests-2026-11-01.md): flooded through the cap face seal, glands dry | Fail; no passing record filed for the redesign |
| Does the turbidity sensor fit the pod? | [RR-30](test/rr-30-turbidity-pod-pla-fit-2026-11-06.md), PLA | Pass (fit only, no seal) |
| Do the fins help? | [Roll-decay CFD](simulations/hull-hydrodynamics/README.md#test-assembly-10-multi-night-run-run-2026-11-12-to-2026-11-13) | Keep them; benefit is an estimate |

Every test, run or planned, is in the [risk-reduction register](test/risk-reduction-register.md).

## Next

- **RR-34:** weekly checks on 2027-01-03, 01-10 and 01-17, then weigh and open the float.
- **Housing seal:** measure the O-ring and groove and settle the size
  ([SCO-137](https://linear.app/scout1/issue/SCO-137)), then file a passing seal and 5 m pressure record
  ([SCO-177](https://linear.app/scout1/issue/SCO-177), [SCO-293](https://linear.app/scout1/issue/SCO-293)).
- **Turbidity pod:** add the cable exit, print in PETG, pot it and soak it
  ([SCO-176](https://linear.app/scout1/issue/SCO-176)).
- **Fins:** impact analysis with and without them ([SCO-335](https://linear.app/scout1/issue/SCO-335)),
  and a tub roll-decay test.
- **PCB housing:** waits for the board dimensions ([SCO-321](https://linear.app/scout1/issue/SCO-321)).

## Contents

```
mechanical/
├── cad/                        CAD models (STEP) and drawings (PDF)
│   ├── floatation/             Current printed float, plus every earlier hull
│   ├── electronics-housing/    Sealed electronics housing, and packaging/ for the stack inside it
│   ├── sensor-housing/         Turbidity pod
│   ├── stem/                   Earlier design: sensor stem
│   └── solar-mount/            Earlier design: solar panel bracket
├── simulations/                Re-runnable calculators — see simulations/README.md
│   ├── buoy-stability/         Waterline, GM, righting curve, interactive explorer
│   ├── buoy-viewer/            3D viewer of every design
│   └── hull-hydrodynamics/     Roll and heave: Capytaine and OpenFOAM
└── test/                       Test records (rr-*.md) and the risk-reduction register
```

## Earlier design: foam-filled wedge buoy

From August to mid-October 2026 the buoy was an 18 in ring of six foam-filled, bolted wedges around a
chassis, later with a 24 in steel ballast stem. It was superseded by the printed float
on 2026-10-14 to 10-16, when the buoy became battery-only. Its tasks are
[shelved, not deleted](../docs/planning/shelved-wedge-foam-design-tasks.md).

| Topic | Where the record lives |
|---|---|
| CAD and design reasoning | [floatation README](cad/floatation/README.md), [design notes](../docs/hub/design-notes.md) |
| Loads, mass, stability, print settings | [Buoy Structural Engineering](../docs/engineering/buoy-structural/README.md) |
| Design panel review, 2026-08-21 | [write-up](../docs/engineering/reviews/buoy-preliminary-design-panel-review-2026-08.md) |
| FEA, weights, drop and buckling checks | [test README](test/README.md) |
