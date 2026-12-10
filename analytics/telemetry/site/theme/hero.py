"""Buttons, text links, the photographic hero, and section heading blocks."""

CSS = """/* ── Buttons ──────────────────────────────────────────────────────────────── */
/* Every button is a console key (console/web key.css): the console's corner, height and bevel, a
   pixel of travel, and a lagoon primary, so the site and the console press the same way. */
.btn{position:relative;display:inline-flex;align-items:center;gap:var(--space-2);height:var(--control);
  padding:0 var(--space-3) var(--space-0-5);border-radius:var(--radius-sm);
  white-space:nowrap;max-width:100%;box-shadow:var(--bevel);
  border:1px solid var(--color-line-strong);color:var(--color-text);background:transparent;cursor:pointer;
  transition:transform var(--dur-1) var(--ease-out),box-shadow var(--dur-1) var(--ease-out);
  font:var(--type-body-medium)}
/* Hover changes colour only, as the console's key (P2-29); press drops a pixel. */
.btn:hover{background:var(--color-canvas-sunken);opacity:1}
.btn:active{transform:translateY(1px);box-shadow:var(--rule-under);transition-duration:var(--dur-1)}
.btn-primary,.btn-primary:hover{background:var(--color-accent);box-shadow:var(--bevel-primary);
  border-color:var(--color-accent);color:var(--color-on-accent)}
.btn-primary:hover{filter:brightness(.92)}
.btn-primary:active{box-shadow:var(--bevel-pressed)}
/* Calls to action (the hero, a section's closing call) are the large control (ADR-0020 §3). */
.hero .btn,.cta .btn,.live-band .btn{height:var(--control-lg);padding:0 var(--space-4) var(--space-0-5)}
.btn svg{width:1.05em;height:1.05em}
.btn-row{display:flex;flex-wrap:wrap;gap:var(--space-4);align-items:center}
.center .btn-row{justify-content:center}
.textlink{display:inline-flex;align-items:center;gap:var(--space-2);color:var(--color-text);font:var(--type-body-medium);min-height:var(--control-sm)}
.textlink svg{width:0.9em;height:0.9em;transition:transform var(--dur-3) var(--ease-out)}
.textlink:hover{opacity:1;color:var(--color-accent)}
.textlink:hover svg{transform:translateX(3px)}

/* Over the home hero the header floats on the photograph: no sand bar cutting the top of the
   frame. `html.at-top` is seeded by the inline head script before first paint (no sand flash
   on load), then kept by reveal.js from a sentinel spanning the hero, so the header fades to
   its normal sand only once it has scrolled past the photograph. Wide screens only: on a phone
   the header stays the sand bar, so its drop-down menu keeps dark type. Scoped to `.page-home` — every other page has a light ground under
   the header and must keep its dark type. */
@media(min-width:640px){.page-home .site-header{transition:background var(--dur-2) var(--ease-out),
  backdrop-filter var(--dur-3) var(--ease-out)}
html.at-top .page-home .site-header{background:transparent;backdrop-filter:none;
  -webkit-backdrop-filter:none}
html.at-top .page-home .site-header .brand,
html.at-top .page-home .site-header .nav-links a[aria-current=page]{color:var(--on-image)}
/* The brand mark is black raster artwork, so `color` cannot reach it — it stayed dark against
   the photograph while every other header element inverted. Same whitening filter the chat
   avatar uses on the same asset. Transitioned so it changes with the header, not after it. */
.brand .mark{transition:filter var(--dur-2) var(--ease-out)}
html.at-top .page-home .site-header .brand .mark{filter:brightness(0) invert(1)}
html.at-top .page-home .site-header .nav-links a,
html.at-top .page-home .site-header .nav-social a,
html.at-top .page-home .site-header .nav-chat{color:var(--on-image)}
html.at-top .page-home .site-header .nav-links a:hover,
html.at-top .page-home .site-header .nav-social a:hover,
html.at-top .page-home .site-header .nav-chat:hover{color:var(--on-image)}}
/* The sentinel is a zero-height marker, never a visible element. */
/* Spans the hero minus one header height, so it stays on screen exactly while the header is
   still over the photograph — not just for the first pixel of scroll. */
.hero-sentinel{position:absolute;top:0;bottom:var(--topbar);left:0;width:1px;pointer-events:none}
/* ── Hero ─────────────────────────────────────────────────────────────────── */
/* A full-viewport cinematic stage: the photograph is the backdrop and the type sits over it,
   rather than a text screen stacked above a banner. The whole hero re-points the palette
   tokens to their dark-ground equivalents, so every child (buttons, eyebrow, signals) inverts
   through the cascade instead of needing its own override. */
.hero{
  --color-text:var(--on-image);     /* h1, .btn text, .textlink */
  --color-canvas:var(--scrim-image);
  --color-text-muted:var(--on-image-muted);
  --color-text-subtle:var(--on-image-muted);  /* eyebrow, hero-expand: measured on the scrim */
  --color-line-strong:var(--on-image-muted);  /* .btn border */
  --color-canvas-sunken:color-mix(in srgb,var(--on-image) 14%,transparent);  /* .btn hover */
  --line:color-mix(in srgb,var(--on-image) 24%,transparent);  /* .btn bevel on the photograph */
  --color-focus:var(--p-lagoon-200);  /* the console's night focus ring, visible on the scrim */
  position:relative;isolation:isolate;padding-block:0;text-align:center;overflow:hidden;
  /* Pulled up under the sticky header so the photograph runs to the very top of the page and
     the first screen is a true full viewport, not a viewport minus the nav. `.hero-body`
     carries the header's height back as padding so the type still optically centres. */
  margin-top:calc(var(--topbar) * -1);padding-top:var(--topbar);
  min-height:100vh;min-height:100svh;display:flex;flex-direction:column;
  justify-content:center;background:var(--scrim-image)}
/* GENERIC media figure. `.hero-figure` is NOT hero-only — Science's "Bleaching alert levels"
   section reuses the class for its bleaching photograph, so this block must keep describing a
   normal-flow, cover-cropped figure whose height comes from its ratio class (a fixed height as
   well derived the width from it and pushed the figure past a phone's edge, S-30). Every hero-specific change below is scoped
   to `.hero .hero-figure`. Scoping this wrong tears the Science figure out of the document
   flow, which is exactly what happened the first time. */
.hero-figure{margin-top:0;overflow:hidden;position:relative;
  background:var(--color-canvas-sunken)}
.hero-figure img,.hero-figure .atmos{position:absolute;inset:0;width:100%;height:100%;
  object-fit:cover}
.hero-figure figcaption{position:absolute;left:0;right:0;bottom:0;z-index:2;
  padding:var(--space-6) var(--space-6);text-align:left;color:var(--on-image);
  background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--scrim-image) 50%,transparent));font:var(--type-small)}
/* HERO ONLY: the figure stops being a banner and becomes the full-screen backdrop. */
.hero .hero-figure{position:absolute;inset:0;height:auto;z-index:0;margin:0}
/* Layered scrim: darkest through the middle where the title sits (so contrast is carried by
   the gradient, not by luck about how bright the photo is there) and at the very bottom for
   the caption, while the corners stay open so the reef is still legible as a reef. */
/* The radial is sized and stepped to the *type column*, not to taste: each stop was set by
   measuring the worst-case contrast on the real glyph boxes over the real photograph, since
   the hero text is centred and its block boxes run far wider than its letters. Corners stay
   near 0.45 alpha so the reef still reads as a reef. Re-measure if the photo is ever
   replaced — a brighter frame moves every one of these numbers. */
.hero-scrim{position:absolute;inset:0;z-index:1;pointer-events:none;
  background:
    radial-gradient(105% 88% at 50% 47%,color-mix(in srgb,var(--scrim-image) 72%,transparent) 0%,color-mix(in srgb,var(--scrim-image) 58%,transparent) 40%,
      color-mix(in srgb,var(--scrim-image) 34%,transparent) 66%,color-mix(in srgb,var(--scrim-image) 10%,transparent) 85%,transparent 100%),
    linear-gradient(180deg,color-mix(in srgb,var(--scrim-image) 62%,transparent) 0%,color-mix(in srgb,var(--scrim-image) 44%,transparent) 38%,
      color-mix(in srgb,var(--scrim-image) 54%,transparent) 72%,color-mix(in srgb,var(--scrim-image) 88%,transparent) 100%)}
.hero-body{position:relative;z-index:3;width:100%;
  padding-block:var(--space-section)}
.hero .eyebrow{margin-bottom:var(--space-6)}
.hero .btn-row{justify-content:center;margin-top:var(--space-8)}
.hero-title{color:var(--color-text);
  margin:0;font:var(--type-brand-display);letter-spacing:var(--track-brand-display)}
.hero-expand{
  text-transform:uppercase;color:var(--color-text-subtle);margin:var(--space-4) 0 0;font:var(--type-label);letter-spacing:var(--track-caps)}

/* ── Section heading block ────────────────────────────────────────────────── */
.head-block{max-width:56ch}
.head-block.center{margin-inline:auto}
.head-block h2{margin-bottom:var(--space-3)}
.head-block .lead{margin-top:var(--space-2)}

"""
