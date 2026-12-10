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
/* ── Buoy: the exploded schematic (ADR-0021 §1, a scrubbed sequence) ───────────────
   Drawn exploded and labelled, which is the resting state. With view timelines and no motion
   preference, each part starts closed up (its own keyframes, since the site may not invent a
   custom property) and separates as the drawing crosses the screen; the labels arrive last. */
.explode-figure{margin:var(--space-8) auto 0;max-width:30rem}
.explode-svg{display:block;width:100%;height:auto;overflow:visible;view-timeline:--explode block}
.ex-part{fill:none;stroke:var(--ink);stroke-width:1.5;vector-effect:non-scaling-stroke}
.ex-c rect{fill:var(--accent-soft)}
.ex-d path{fill:var(--surface-sunken)}
.ex-water{stroke:var(--accent);stroke-dasharray:6 6;vector-effect:non-scaling-stroke}
.ex-label{fill:var(--ink);stroke:none;font:var(--type-small-medium)}
.ex-sub{fill:var(--ink-muted);stroke:none;font:var(--type-small)}
@supports (animation-timeline:view()){
  @media (prefers-reduced-motion:no-preference){
    .ex-part{animation:linear both;animation-timeline:--explode;
      animation-range:entry 30% cover 50%}
    .ex-a{animation-name:ex-a}.ex-b{animation-name:ex-b}.ex-c{animation-name:ex-c}
    .ex-e{animation-name:ex-e}.ex-f{animation-name:ex-f}
    .ex-part text{animation:fx-step linear both;animation-timeline:--explode;
      animation-range:cover 35% cover 50%}
    @keyframes ex-a{from{transform:translateY(100px)}}
    @keyframes ex-b{from{transform:translateY(72px)}}
    @keyframes ex-c{from{transform:translateY(40px)}}
    @keyframes ex-e{from{transform:translateY(-40px)}}
    @keyframes ex-f{from{transform:translateY(-60px)}}
  }
}
/* ── Buoy: the packet, 46 bytes wide. Each field is as wide as its bytes; pointing at one (or
   tabbing to it) names it above the strip. Every name is in the markup, so a screen reader
   reads the whole packet in order. ── */
.packet{position:relative;margin:0;padding-top:var(--space-12)}
.packet-strip{display:flex;gap:var(--space-0-5);list-style:none;margin:0;padding:0}
.pk{flex:1;min-height:var(--control-touch);border-radius:var(--radius-sm);cursor:default;
  background:var(--accent-soft);transition:background var(--dur-2) var(--ease-out)}
.pk:nth-child(even){background:color-mix(in srgb,var(--accent) 34%,var(--bg))}
.pk:is(:hover,:focus-visible){background:var(--accent)}
.pk-b2{flex:2}.pk-b3{flex:3}.pk-b4{flex:4}.pk-b14{flex:14}
.pk-tip,.packet-caption{position:absolute;left:0;top:0;font:var(--type-small);
  transition:opacity var(--dur-2) var(--ease-out)}
.pk-tip{opacity:0;color:var(--ink);pointer-events:none}
.pk:is(:hover,:focus-visible) .pk-tip{opacity:1}
.packet-caption{color:var(--ink-muted)}
.packet:has(.pk:is(:hover,:focus-visible)) .packet-caption{opacity:0}
.reading{list-style:none;padding:0;columns:2 16rem}
"""
