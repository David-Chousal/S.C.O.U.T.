# Schematics

> **Rev A only, superseded 2026-10-12 and never built.** The current wiring reference is the Rev B
> [Electronics Drawing Set](../../docs/engineering/electronics-drawing-set.md). There is no Rev B KiCad
> file here. What changed is listed in [Rev A history](../README.md#rev-a-history).

**Authoritative source for Rev A:** `scout-reva.kicad_sch` (+ `scout-reva.kicad_pro` to open the project
cleanly in KiCad). `scout-reva-schematic.pdf` is a human-readable export of the same design —
if the two ever disagree, the `.kicad_sch` wins.

Rev A was ERC-clean (0 violations) and reviewed against manufacturer documentation. Do not wire from
it: its turbidity sensor, DS18B20 pin (`D5`, now `D12`) and power path are all out of date.
