# Mechanical Simulations and Calculators

> **Summary** — Re-runnable engineering calculators for the buoy: code, inputs, and dated results.
> Open a calculator's `README.md` for what it computes and how to run it. The **newest
> results are always the current answer**; older dated ones are kept as history.
>
> Part of [`mechanical/`](../README.md). Method write-ups live in
> [`docs/engineering/buoy-structural/`](../../docs/engineering/buoy-structural/README.md).

---

## Calculators

The current buoy body is the printed float, Test Assembly 10 (`ta10`). The wedge and ballast entries are
earlier designs.

| Calculator | Computes | Current results | Interactive |
|---|---|---|---|
| [`buoy-stability/`](buoy-stability/README.md) | Waterline, freeboard, GM, full righting-arm curve (0–180°), self-righting check, minimum ballast, sweeps over housing mass / cap height / ballast depth | [`results/2026-09-29/`](buoy-stability/results/2026-09-29/) | [`stability-explorer.html`](buoy-stability/results/2026-09-29/stability-explorer.html) (download and open in a browser). Holds 18 designs including `ta10`; the CSV and PNG files beside it cover the earlier wedge-and-ballast buoy |
| [`buoy-stability/float-displacement/`](buoy-stability/float-displacement/README.md) | Displaced mass against draft for a printed float, with every logged tub run plotted on it | Charts in the folder | None |
| [`buoy-stability/printed-float-tip-explorer/`](buoy-stability/printed-float-tip-explorer/README.md) | Tilt and righting arm of the October printed float (v8, v9) | Superseded as the current body by `ta10` | [`printed-float-tip-explorer.html`](buoy-stability/printed-float-tip-explorer/printed-float-tip-explorer.html) |
| [`buoy-stability/studies/mooring-attachment-height/`](buoy-stability/studies/mooring-attachment-height/README.md) | Heel against mooring attachment height | Earlier ballast-stem buoy only | None |
| [`hull-hydrodynamics/`](hull-hydrodynamics/README.md) | Heave and roll periods, added mass and damping (Capytaine), roll decay with and without fins (OpenFOAM) | [Test Assembly 10 run](hull-hydrodynamics/README.md#test-assembly-10-multi-night-run-run-2026-11-12-to-2026-11-13) | None |
| [`buoy-viewer/`](buoy-viewer/README.md) | Nothing: it shows the CAD of 20 designs in 3D | Rebuilt from the STEP files | [`buoy-viewer.html`](buoy-viewer/buoy-viewer.html) |

## How "current" is marked

- **Code is never versioned by filename** ([CONVENTIONS § Versions](../../docs/CONVENTIONS.md#versions)).
  Each calculator has one live copy; git history holds earlier states, and each calculator's
  README keeps a dated changelog.
- **Results are dated folders:** `results/YYYY-MM-DD/`. The latest date is current, and this
  table links it. Re-running a calculator writes a new dated folder; don't edit old ones.
- **Inputs change → re-run → new folder → update this table** in the same PR.
