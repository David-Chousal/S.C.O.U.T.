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
"""
