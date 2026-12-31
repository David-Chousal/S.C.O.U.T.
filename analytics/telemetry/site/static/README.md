# Site static assets

Everything here is copied verbatim into `<site>/assets/` at build time by
`telemetry/site/build.py`. All same-origin — the published pages never request an external host.

```
static/
├── js/           One small script per interaction: reveal, chat (Fred), packet and dial (Buoy),
│                 dhw (Science), loop (scene video). Hand-written, no dependencies.
├── fonts/        Self-hosted WOFF2 (optional): DM Sans (prose) and JetBrains Mono (measured
│                 values), built by scripts/subset_site_fonts.py. If dmsans-latin.woff2 is
│                 absent the pages fall back to the system sans and mono stacks.
├── explorer/     The stability stage on the Buoy page: pick a design, see it float in 3D, tilt it, read
│                 whether it comes back. explorer.js, explorer-ui.js, stage3d.js and explorer.css are hand-written;
│                 data.json, models/ and vendor/ are generated, not hand-edited:
│                 python3 -m telemetry.site.design_explorer <stability-explorer.html> (from analytics/), from
│                 mechanical/simulations/buoy-stability/ and mechanical/simulations/buoy-viewer/.
└── img/          Photographs, renders, drawings and the brand mark. A reef photograph appears only
                  when its file is here AND its photographer is recorded in imagery.py; the credit
                  is shown on the Credits page (the Ocean Image Bank licence requires it). Masters
                  and how each crop was made: assets/photos/README.md. Smaller widths and
                  variants.json come from scripts/encode_site_images.py --variants.
```

Fonts and reef photographs are optional: without them the site falls back to system fonts and
authored inline-SVG scenes, or leaves the figure out.
