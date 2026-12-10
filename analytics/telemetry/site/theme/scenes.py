"""Scenes: the unit of a revamped page (ADR-0021 §3).

A scene is one visual, an eyebrow, a headline, at most one line and at most one key. ``split``
sets the visual beside the text on the white ground; ``full`` lays the text over a full-bleed
photograph or video, the dark image treatment ADR-0021 §2 allows (its token re-points are shared
with the hero in ``hero.py``). No new breakpoint: the split wraps by its own width.
"""

CSS = """
/* ── Scenes ─────────────────────────────────────────────────────────────────── */
.scene{position:relative;isolation:isolate;padding-block:var(--space-section)}
.scene-text{position:relative;z-index:1;max-width:var(--measure)}
.scene-text h2{max-width:20ch}
.scene-line{color:var(--ink-muted);font:var(--type-lead);margin:var(--space-4) 0 0}
.scene-action{margin-top:var(--space-6)}
/* Split: two tracks of at least 24rem, so it stacks on its own when they no longer fit. */
.scene-split .scene-inner{display:grid;gap:var(--space-8);align-items:center;
  grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr))}
.scene-split .scene-media{border-radius:var(--radius-md);overflow:hidden;
  border:1px solid var(--line);background:var(--surface-sunken)}
.scene-split .scene-media img,.scene-split .scene-media video{display:block;width:100%;height:auto}
.scene-split.scene-end .scene-media{order:2}
/* Full: the visual fills the screen; the text sits at its foot on a scrim that darkens toward
   the type. The scrim is checked against each photograph when a scene ships (ADR-0021 §2). */
.scene-full{min-height:100vh;min-height:100svh;display:flex;align-items:flex-end;
  background:var(--scrim-image);overflow:hidden;color:var(--ink)}
.scene-full .scene-media{position:absolute;inset:0;z-index:0}
.scene-full .scene-media img,.scene-full .scene-media video{width:100%;height:100%;object-fit:cover}
.scene-full::after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;
  background:linear-gradient(0deg,color-mix(in srgb,var(--scrim-image) 82%,transparent),
    transparent 64%)}
.scene-full .scene-inner{position:relative;z-index:1;width:100%}
.scene-full.scene-end .scene-text{margin-inline-start:auto}
/* Looping video (ADR-0021 §1): the poster holds the frame until loop.js plays it. The pause key
   sits in the corner as a round console key, on the scene's own tokens. */
.loop{position:relative;margin:0;height:100%}
.loop video{display:block;width:100%;height:100%;object-fit:cover}
.loop-key{position:absolute;right:var(--space-4);bottom:var(--space-4);z-index:2;
  min-width:var(--control-sm);min-height:var(--control-sm);padding:0 var(--space-3);
  border:1px solid var(--line-strong);border-radius:var(--radius-full);cursor:pointer;
  background:color-mix(in srgb,var(--scrim-image) 72%,transparent);color:var(--on-image);
  font:var(--type-label);letter-spacing:var(--track-caps);text-transform:uppercase;
  transition:border-color var(--dur-2) var(--ease-out)}
.loop-key:hover{border-color:var(--on-image)}
.loop-key:focus-visible{outline-color:var(--on-image)}
/* Figures (Home): large numbers with their labels under them, as SpaceX's spec rows. Wrap by
   their own width (9rem tracks: two by two on a 375 px phone, four across from about 640 px),
   so no breakpoint is added. */
.figures{display:grid;gap:var(--space-8) var(--space-6);margin:0;
  grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr))}
.figure-cell{display:flex;flex-direction:column;border-top:1px solid var(--line);
  padding-top:var(--space-4)}
.figures dd{order:1;margin:0;color:var(--ink);font:var(--type-brand-heading);
  letter-spacing:var(--track-tight);font-variant-numeric:tabular-nums}
.figures dt{order:2;margin-top:var(--space-2);color:var(--ink-muted);font:var(--type-small)}
/* Signals (Home): one icon, a name and a line each. */
.signals{list-style:none;margin:0;padding:0;display:grid;gap:var(--space-8) var(--space-6);
  grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr))}
.signal h3{margin-bottom:var(--space-1)}
.signal p{margin:0;color:var(--ink-muted);font:var(--type-small)}
/* The count to Hawaii (Home). */
.countdown-figure{margin:0 0 var(--space-4);color:var(--ink);font:var(--type-brand-title);
  letter-spacing:var(--track-brand-title)}
.countdown .lead{margin-inline:auto}
"""
