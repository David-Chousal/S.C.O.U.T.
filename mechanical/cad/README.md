# CAD

Source CAD models and exported STEP/STL, organized by subsystem.

| Folder | Contents |
|---|---|
| [floatation/](floatation/) | Current printed float (Test Assembly 10), plus every earlier hull |
| [electronics-housing/](electronics-housing/) | Sealed electronics housing and the stack inside it |
| [sensor-housing/](sensor-housing/) | Turbidity pod |
| [stem/](stem/) | Earlier design: member that carried the sensor pod underwater |
| [solar-mount/](solar-mount/) | Earlier design: solar panel bracket |

## Current buoy: Test Assembly 10

There is no single STEP of the whole current buoy. It is these parts, exported from Fusion on
2026-11-13 ([details](floatation/test-assembly-10.md)):

| Part | File |
|---|---|
| Float | [`floatation/test-assembly-10-float-2026-11-13.step`](floatation/test-assembly-10-float-2026-11-13.step) |
| Housing cap with SMA bulkhead | [`electronics-housing/electronics-housing-cap-sma-bulkhead-2026-11-13.step`](electronics-housing/electronics-housing-cap-sma-bulkhead-2026-11-13.step) |
| Electronics stack | [`electronics-housing/packaging/electronics-stack-option-c-2026-11-13.step`](electronics-housing/packaging/electronics-stack-option-c-2026-11-13.step) |

The housing body used in Test Assembly 10 is not exported separately, and the potted turbidity pod has no
CAD in the repo yet.

## Earlier full assemblies (foam-filled wedge buoy)

Superseded by the printed float on 2026-10-14. Kept as history; the stability calculator still uses them.

- **[`full-buoy-assembly-v7.step`](full-buoy-assembly-v7.step)**, Fusion "DFM Assembly 2", exported
  2026-10-06. Same parts as v6 plus **two new bodies dated 2026-10-05**, consistent with the
  [larger flange housing](electronics-housing/README.md#larger-flange-housing-on-the-chassis-lip--2026-10-06-drawing-in-repo-step-not-yet).
  That reading is inferred from the part list, not stated by John, and v7 was not diffed against v6
  beyond it.
- **[`full-buoy-assembly-v6.step`](full-buoy-assembly-v6.step)**, Fusion "DFM Assembly 2", exported
  2026-09-29. It has **1.5 in wedge-bottom caps**, the 7.0 in chassis, the six v5 wedges, the **24 in 316
  ballast pipe (4816K51) in a 6040T56 slip-on mount**, and six tentative alignment pegs. No housing, solar
  mount, pod or lead is modelled. The [stability calculator](../simulations/buoy-stability/README.md)
  reads its cap geometry.
- **[`full-buoy-assembly-v5.step`](full-buoy-assembly-v5.step)**, Fusion "DFM Assembly", exported
  2026-09-25. It holds the v5 floatation ring, chassis and caps, cable routing, and the `3076T33` stand-in
  mooring ring, and it is the model the 2026-09-25 FEA re-check ran on.

These files sit here rather than in a subsystem folder because each spans all of them.

Versioned filenames only for physical artifacts (`part-name-v2.step`) — see
[CONVENTIONS.md § Versions](../../docs/CONVENTIONS.md#versions).

## Native source

> **Since the printed float (October 2026), the newest parts are modelled in Fusion too:** Test Assemblies 9 and
> 10, the SMA cap and the electronics stack are all Fusion exports. The split below is the August 2026
> decision and still describes the older parts.

**Resolved 2026-08-25** (was flagged 2026-08-24 below): CAD work is deliberately split by tool,
not migrating wholesale off Onshape.

- **Part geometry — Onshape.** Individual part modeling (wedges, chassis, housings, all of it)
  continues in Onshape, same as always.
- **Assembly — moving to Fusion 360.** John is gradually shifting assembly work (fitting parts
  together, checking clearances/interferences, the whole-buoy view) to Fusion 360. This is a
  slow, ongoing move, not a cutover — expect both tools in active use for a while.
- **FEA — Fusion 360**, unchanged and already documented in
  [`mechanical/test/README.md`](../test/README.md).

Per [CONVENTIONS.md § File formats](../../docs/CONVENTIONS.md#file-formats), the native-source
reference for cloud CAD tools is a share link, not a repo file. For part geometry, that's still:

**[S.C.O.U.T. mechanical — Onshape document](https://cad.onshape.com/documents/dde7d770a7f2e84b52bc9fb5/w/ae73f9a2c15a69a24bbaec2a/e/c10fd1132e8b0e9eb908d70b)**

This one Onshape document holds the whole project's part geometry — floatation, sensor housing,
electronics housing, all of it — not a separate document per subsystem. Internal tab/part
naming inside it doesn't always match this repo's file names (Onshape's auto-generated "Copy 1
Copy 2" naming); the `README.md` in each subsystem folder here is the clearer map of what each
STEP export is. Fusion assembly files aren't yet tracked with their own share link here — add
one once the assembly move is far enough along to be the thing a teammate should actually open.

<details>
<summary>Flagged 2026-08-24, resolved 2026-08-25 (kept for the record)</summary>

John mentioned switching primary CAD modeling work to Fusion 360 in the
[2026-08-24 SCOUT Weekly](../../docs/planning/meeting-notes.md#2026-08-24--scout-weekly)
("because it's just better"), without saying whether that meant all modeling or just FEA (Fusion
was already the documented FEA tool). Left open rather than guessed at. Clarified 2026-08-25:
part geometry stays in Onshape; only assembly is moving to Fusion, gradually.

</details>
