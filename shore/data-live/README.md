# Received telemetry (live)

Real CSVs land here when a computer receives from the shore station over USB
(`run_receiver.py`) or merges a retrieved SD card (`import_sd_card.py`), one file per buoy per UTC day
(`SCOUT-01_20260814.csv`), exactly as [data-schema.md](../../docs/engineering/data-schema.md)
specifies. **This directory is tracked in git** — that is the whole point of it. Readings the shore
station pushes over its own WiFi go straight to the [team console](https://console.scoutscu.com),
not here.

## Why this is separate from `../data/`

`../data/` is gitignored scratch for loopback and demo runs, and the Pages workflow
regenerates it from the simulator on every build while this directory is empty. Received telemetry
kept there would never be committed, and simulated rows could be mixed into it.

Keeping the two apart means the regeneration step has no path to real data even if the
selection logic in [`scout_shore/publish.py`](../scout_shore/publish.py) were bypassed.

## What publishing does with it

The moment this directory contains a `.csv`, the Pages workflow analyses it instead of the
simulator's output, with no workflow edit or flag. **No reading appears on the public site either
way**: since 2026-12-10 it shows no buoy data
([ADR-0020](../../docs/decisions/0020-public-site-design-contract.md)).

As of 2026-12-31 it holds only this README and a `.gitkeep`, neither of which counts as telemetry.
