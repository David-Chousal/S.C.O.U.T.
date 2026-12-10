# Buoy renders

> **Summary** — How the Buoy page's hero and exploded view are made: Test Assembly 10's real STEP
> files, meshed with cadquery and rendered in the browser with the site's own three.js. Re-run
> these steps when the CAD changes, so the website shows the current buoy.

---

## What is rendered

| Render | Parts (STEP, `mechanical/cad/`) |
|---|---|
| `hero` | `floatation/test-assembly-10-float-2026-11-13.step` + `electronics-housing/electronics-housing-cap-sma-bulkhead-2026-11-13.step`, assembled as exported (same frame) |
| `layer-cap` | the SMA-bulkhead cap |
| `layer-stack` | `electronics-housing/packaging/electronics-stack-option-c-2026-11-13.step`, its floor placed 1.05 in above the keel, as [`test-assembly-10.md`](../../mechanical/cad/floatation/test-assembly-10.md) records the compartment floor |
| `layer-float-back`, `layer-float-front` | the Test Assembly 10 float, cut through its axis by the vertical plane facing the camera (`half` in `shots.json`); the page paints the stack and cap between the two halves, so they rise out of the float's opening instead of from behind it |
| `layer-pod` | `sensor-housing/sensor-housing-assembly-v9.step` ("Ribbed") |

The layers share one orthographic camera tilted 15°, with the parts drawn apart to scale (cap and
stack lifted 230 mm, the pod 136 mm below the keel; paint order pod, float back, stack, cap, float front). `theme/scenes.py` slides them back to their
assembled places on the scroll; if you change a lift here, change its percentage there.

Not modelled, so not drawn: the antenna whip (it stands from the SMA bulkhead), the cable glands
in the three PG11 holes, the line to the pod and the mooring. The electronics housing is inside
the float and is not shown; which housing body Test Assembly 10 uses is not recorded in the CAD
README.

## Steps

```bash
uv venv --python 3.12 /tmp/cadenv && uv pip install --python /tmp/cadenv/bin/python cadquery numpy
```

```bash
/tmp/cadenv/bin/python scripts/buoy-renders/mesh_parts.py scripts/buoy-renders/parts float=mechanical/cad/floatation/test-assembly-10-float-2026-11-13.step cap=mechanical/cad/electronics-housing/electronics-housing-cap-sma-bulkhead-2026-11-13.step stack=mechanical/cad/electronics-housing/packaging/electronics-stack-option-c-2026-11-13.step pod=mechanical/cad/sensor-housing/sensor-housing-assembly-v9.step
```

```bash
python3 scripts/buoy-renders/server.py
```

Open `http://127.0.0.1:8777/scripts/buoy-renders/render.html?run` in a browser with WebGL; the
tab title reads `done` when every shot in `shots.json` is saved to `out/`. Then:

```bash
python3 scripts/buoy-renders/export_webp.py
```

`parts/` and `out/` are not committed (`.gitignore`); the WebP files in
`analytics/telemetry/site/static/img/buoy/` are.
