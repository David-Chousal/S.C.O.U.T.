"""Buttons, text links, the photographic hero, and section heading blocks."""

CSS = """/* ── Buttons ──────────────────────────────────────────────────────────────── */
/* Every button is a console key (console/web key.css): the console's corner, height and bevel, a
   pixel of travel, and a lagoon primary, so the site and the console press the same way. */
.btn{position:relative;display:inline-flex;align-items:center;gap:var(--space-2);height:var(--control);
  padding:0 var(--space-3) var(--space-0-5);border-radius:var(--radius-sm);
  white-space:nowrap;max-width:100%;box-shadow:var(--bevel);
  border:1px solid var(--line-strong);color:var(--ink);background:transparent;cursor:pointer;
  transition:transform var(--dur-1) var(--ease-out),box-shadow var(--dur-1) var(--ease-out);
  font:var(--type-body-medium)}
/* Hover changes colour only, as the console's key (P2-29); press drops a pixel. */
.btn:hover{background:var(--surface-sunken)}
.btn:active{transform:translateY(1px);box-shadow:var(--rule-under);transition-duration:var(--dur-1)}
.btn-primary,.btn-primary:hover{background:var(--accent);box-shadow:var(--bevel-primary);
  border-color:var(--accent);color:var(--on-accent)}
.btn-primary:hover{filter:brightness(.92)}
.btn-primary:active{box-shadow:var(--bevel-pressed)}
/* Calls to action (the hero, a section's closing call) are the large control (ADR-0020 §3). */
.hero .btn,.cta .btn,.live-band .btn{height:var(--control-lg);padding:0 var(--space-4) var(--space-0-5)}
.btn svg{width:1.05em;height:1.05em}
.btn-row{display:flex;flex-wrap:wrap;gap:var(--space-4);align-items:center}
.center .btn-row{justify-content:center}
.textlink{display:inline-flex;align-items:center;gap:var(--space-2);color:var(--ink);font:var(--type-body-medium);min-height:var(--control-sm)}
.textlink svg{width:0.9em;height:0.9em;transition:transform var(--dur-3) var(--ease-out)}
.textlink:hover{color:var(--accent)}
.textlink:hover svg{transform:translateX(3px)}

/* Over the home hero the header floats on the photograph: no sand bar cutting the top of the
   frame. `html.at-top` is seeded by the inline head script before first paint (no sand flash
   on load), then kept by reveal.js from a sentinel spanning the hero, so the header fades to
   its normal sand only once it has scrolled past the photograph. On a phone too (David,
   2026-12-10); only an open phone menu brings the sand bar back, so its drop-down keeps dark type. Scoped to a page whose
   hero carries the `.hero-sentinel` (Home and Buoy, both dark): every other page has a light
   ground under the header and must keep its dark type. */
/* The coral fills the right; its empty dark water on the left carries the type (David,
   2026-12-10, after SpaceX's hero). The layout follows the window's shape, not its width. In
   portrait, as SpaceX's phone hero, the coral fills the top and fades into the dark ground, and
   the type sits at the foot of the screen. In landscape the photograph fills the frame anchored
   right and the type sits beside the coral (the orientation query after the scrim). */
.hero .hero-figure img{object-position:72% 50%;
  -webkit-mask-image:linear-gradient(180deg,var(--scrim-image) 50%,transparent 90%);
          mask-image:linear-gradient(180deg,var(--scrim-image) 50%,transparent 90%)}
body:has(.hero-sentinel) .site-header{transition:background var(--dur-2) var(--ease-out),
  backdrop-filter var(--dur-3) var(--ease-out),opacity var(--dur-3) var(--ease-out),
  transform var(--dur-3) var(--ease-out)}
/* At every width, as on desktop (David, 2026-12-10): clear over the hero, the wordmark, mark,
   chat and the phone's menu button in white. An open phone menu brings the sand bar back, so
   its drop-down keeps dark type on its light panel. */
html.at-top body:has(.hero-sentinel) .site-header:not(:has(.nav-toggle:checked)){background:transparent;backdrop-filter:none;
  -webkit-backdrop-filter:none}
/* The brand mark is black raster artwork, so `color` cannot reach it — it stayed dark against
   the photograph while every other header element inverted. Same whitening filter the chat
   avatar uses on the same asset. Transitioned so it changes with the header, not after it. */
.brand .mark{transition:filter var(--dur-2) var(--ease-out)}
html.at-top body:has(.hero-sentinel) .site-header:not(:has(.nav-toggle:checked)) .brand .mark{filter:brightness(0) invert(1)}
html.at-top body:has(.hero-sentinel) .site-header:not(:has(.nav-toggle:checked)) :is(.brand,.nav-chat,.nav-burger){color:var(--on-image)}
/* The inline links and the social icons only exist in the bar on wide screens. */
@media(min-width:640px){html.at-top body:has(.hero-sentinel) .site-header :is(.nav-links a,.nav-social a){color:var(--on-image)}}
/* The sentinel is a zero-height marker, never a visible element. */
/* Spans the hero minus one header height, so it stays on screen exactly while the header is
   still over the photograph — not just for the first pixel of scroll. */
.hero-sentinel{position:absolute;top:0;bottom:var(--topbar);left:0;width:1px;pointer-events:none}
/* ── Hero ─────────────────────────────────────────────────────────────────── */
/* A full-viewport cinematic stage: the photograph is the backdrop and the type sits over it,
   rather than a text screen stacked above a banner. The whole hero re-points the palette
   tokens to their dark-ground equivalents, so every child (buttons, eyebrow, signals) inverts
   through the cascade instead of needing its own override. */
/* A dark scene (ADR-0021 §2), a dark product window and the blueprint band are the same image
   treatment, so they share these re-points. */
.hero,.scene-full,.window-dark,.blueprints{
  --ink:var(--on-image);     /* h1, .btn text, .textlink */
  --bg:var(--scrim-image);
  --ink-muted:var(--on-image-muted);  /* eyebrow, hero-expand: measured on the scrim */
  --line-strong:var(--on-image-muted);  /* .btn border */
  --surface-sunken:color-mix(in srgb,var(--on-image) 14%,transparent);  /* .btn hover */
  --line:color-mix(in srgb,var(--on-image) 24%,transparent);  /* .btn bevel on the photograph */
  --focus:var(--on-image)}  /* the console's night focus ring, visible on the scrim */
.hero{
  position:relative;isolation:isolate;padding-block:0;text-align:left;overflow:hidden;
  /* Pulled up under the sticky header so the photograph runs to the very top of the page and
     the first screen is a true full viewport, not a viewport minus the nav. `.hero-body`
     carries the header's height back as padding so the type still optically centres. */
  margin-top:calc(var(--topbar) * -1);padding-top:var(--topbar);
  min-height:100vh;min-height:100svh;display:flex;flex-direction:column;
  justify-content:flex-end;background:var(--scrim-image)}
/* GENERIC media figure. `.hero-figure` is NOT hero-only — Science's "Bleaching alert levels"
   section reuses the class for its bleaching photograph, so this block must keep describing a
   normal-flow, cover-cropped figure whose height comes from its ratio class (a fixed height as
   well derived the width from it and pushed the figure past a phone's edge, S-30). Every hero-specific change below is scoped
   to `.hero .hero-figure`. Scoping this wrong tears the Science figure out of the document
   flow, which is exactly what happened the first time. */
.hero-figure{margin-top:0;overflow:hidden;position:relative;
  background:var(--surface-sunken)}
.hero-figure img,.hero-figure .atmos{position:absolute;inset:0;width:100%;height:100%;
  object-fit:cover}
.hero-figure figcaption{position:absolute;left:0;right:0;bottom:0;z-index:2;
  padding:var(--space-6) var(--space-6);text-align:left;color:var(--on-image);
  background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--scrim-image) 50%,transparent));font:var(--type-small)}
/* HERO ONLY: the figure stops being a banner and becomes the full-screen backdrop. */
.hero .hero-figure{position:absolute;inset:0;height:auto;z-index:0;margin:0}
.hero .hero-figure{bottom:auto;height:62%;background:none}

/* Scrim for the left-set type: a left-to-right shade over the empty water the title sits on,
   a band at the top for the header and one at the foot, the coral on the right left open.
   Measured against the coral photograph on 2026-12-10 over the real glyph boxes: the worst is the
   eyebrow at 1024 x 768, 5.7:1 (11.7:1 at 1440 x 900); in portrait the type sits on the plain
   ground (11.8:1). Re-measure if the photograph is ever replaced. */
.hero-scrim{position:absolute;inset:0;z-index:1;pointer-events:none;
  background:linear-gradient(180deg,color-mix(in srgb,var(--scrim-image) 62%,transparent) 0%,transparent 24%)}
/* Landscape: the coral sits beside the type, so the shade stops before it. */
@media (orientation:landscape){
  .hero{justify-content:center}
  .hero .hero-figure{bottom:0;height:auto}
  .hero .hero-figure img{object-position:100% 50%;-webkit-mask-image:none;mask-image:none}
  .hero-scrim{background:
    linear-gradient(90deg,color-mix(in srgb,var(--scrim-image) 80%,transparent) 0%,
      color-mix(in srgb,var(--scrim-image) 72%,transparent) 45%,transparent 75%),
    linear-gradient(180deg,color-mix(in srgb,var(--scrim-image) 62%,transparent) 0%,transparent 24%,
      transparent 72%,color-mix(in srgb,var(--scrim-image) 54%,transparent) 100%)}
}
.hero-body{position:relative;z-index:3;width:100%;max-width:var(--content-wide);
  padding-block:var(--space-section)}
.hero .eyebrow{margin-bottom:var(--space-6)}
.hero .btn-row{justify-content:flex-start;margin-top:var(--space-8)}
.hero-title{color:var(--ink);
  margin:0;font:var(--type-brand-display);letter-spacing:var(--track-brand-display)}
.hero-expand{
  text-transform:uppercase;color:var(--ink-muted);margin:var(--space-4) 0 0;font:var(--type-label);letter-spacing:var(--track-caps)}

/* ── Section heading block ────────────────────────────────────────────────── */
.head-block{max-width:56ch}
.head-block.center{margin-inline:auto}
.head-block h2{margin-bottom:var(--space-3)}
.head-block .lead{margin-top:var(--space-2)}

"""
