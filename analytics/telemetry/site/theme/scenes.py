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
/* ── Buoy (ADR-0021; after SpaceX's vehicle pages and Linear's product windows) ─────────── */
/* Hero: the buoy drawn large in light lines over deep water, the title on its left. */
.buoy-hero{align-items:center;background:linear-gradient(180deg,
  color-mix(in srgb,var(--accent) 46%,var(--scrim-image)),var(--scrim-image) 72%)}
.buoy-hero .scene-media{display:flex;justify-content:flex-end;align-items:center;
  padding:var(--space-16) var(--space-8) var(--space-8)}
.buoy-hero h1{font:var(--type-brand-title);letter-spacing:var(--track-brand-title)}
/* Narrow heroes (a phone) put the drawing in the top half and the text at the foot, so the
   lines never run through the type. Measured on the hero itself, not the viewport. */
.buoy-hero{container:buoy-hero/inline-size}
@container buoy-hero (max-width:40rem){
  .buoy-hero .scene-inner{align-self:flex-end;padding-bottom:var(--space-8)}
  .buoy-hero .scene-media{justify-content:center;align-items:flex-start}
  .buoy-hero .blueprint{height:50%;max-width:none}
}
.blueprint{height:min(80%,40rem);width:auto;max-width:60%;stroke:var(--on-image);
  stroke-width:1.5;fill:none;opacity:.92}
.blueprint .ex-c rect{fill:color-mix(in srgb,var(--on-image) 12%,transparent)}
.blueprint .ex-water{stroke:var(--on-image-muted)}
.ex-part *,.ex-water{vector-effect:non-scaling-stroke}
.ex-water{stroke-dasharray:6 6}
/* The pinned sequence: the stage holds still for a long scroll while the buoy comes apart one
   part at a time and its line in the list lights. Two columns at every width (the list is
   short), so the stage fits a phone's screen. Rests exploded with every line lit. */
.explode-scroll{height:260vh;view-timeline:--explode block}
.explode-stage{position:sticky;top:var(--topbar);display:grid;align-content:center;
  gap:var(--space-6) var(--space-8);min-height:calc(100svh - var(--topbar));
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding-block:var(--space-6)}
.explode-text{display:contents}
.explode-text .head-block{grid-column:1/-1}
.explode-text .subtle{grid-column:1;margin:0}
.explode-art{grid-column:2;grid-row:2/4;align-self:center}
.explode-svg{display:block;width:100%;max-height:60svh;overflow:visible;fill:none;
  stroke:var(--ink);stroke-width:1.5}
.explode-svg .ex-c rect{fill:var(--accent-soft)}
.explode-svg .ex-d path{fill:var(--surface-sunken)}
.explode-svg .ex-water{stroke:var(--accent)}
.ex-steps{list-style:none;margin:0;padding:0;display:grid;gap:var(--space-4);counter-reset:part}
.ex-step{display:grid;grid-template-columns:var(--space-8) minmax(0,1fr)}
.ex-step::before{counter-increment:part;content:"0" counter(part);grid-row:span 2;
  color:var(--accent);font:var(--type-label)}
.ex-step b{color:var(--ink);font:var(--type-body-medium)}
.ex-step span{color:var(--ink-muted);font:var(--type-small)}
@supports (animation-timeline:view()){
  @media (prefers-reduced-motion:no-preference){
    .explode-svg .ex-part,.ex-step{animation:linear both;animation-timeline:--explode}
    .ex-step{animation-name:fx-step}
    .explode-svg .ex-a{animation-name:ex-a}.explode-svg .ex-b{animation-name:ex-b}
    .explode-svg .ex-c{animation-name:ex-c}.explode-svg .ex-e{animation-name:ex-e}
    .explode-svg .ex-f{animation-name:ex-f}
    .ex-a,.ex-step:nth-child(1){animation-range:contain 4% contain 16%}
    .ex-b,.ex-step:nth-child(2){animation-range:contain 16% contain 28%}
    .ex-c,.ex-step:nth-child(3){animation-range:contain 28% contain 40%}
    .ex-step:nth-child(4){animation-range:contain 40% contain 52%}
    .ex-e,.ex-step:nth-child(5){animation-range:contain 52% contain 64%}
    .ex-f,.ex-step:nth-child(6){animation-range:contain 64% contain 76%}
    @keyframes ex-a{from{transform:translateY(100px)}}
    @keyframes ex-b{from{transform:translateY(72px)}}
    @keyframes ex-c{from{transform:translateY(40px)}}
    @keyframes ex-e{from{transform:translateY(-40px)}}
    @keyframes ex-f{from{transform:translateY(-60px)}}
  }
}
/* Overview beside the spec table, values right-aligned as SpaceX sets them. */
.overview{display:grid;align-items:start;gap:var(--space-12) var(--space-16);
  grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr))}
.overview-text .lead{margin:var(--space-4) 0}
.spec-tight .spec-row{grid-template-columns:minmax(0,1fr) auto}
.spec-tight dd{text-align:right;color:var(--ink)}
/* A product window (after Linear): a bar over the thing itself. Dark windows take the image
   ground's tokens (shared with the hero in hero.py). */
.window{margin:0;overflow:hidden;background:var(--surface);border:1px solid var(--line);
  border-radius:var(--radius-md);box-shadow:var(--shadow-float)}
.window-dark{background:var(--bg)}
.window-bar{display:flex;align-items:center;gap:var(--space-4);padding:var(--space-2) var(--space-4);
  background:var(--surface-sunken);border-bottom:1px solid var(--line)}
/* Three decorative dots, drawn as a graphic, not text. */
.window-dots{width:calc(var(--space-3) * 3);height:var(--space-3);background:radial-gradient(
  circle,var(--line-strong) 0 30%,transparent 36%) 0 50%/var(--space-3) var(--space-3) repeat-x}
.window-title{color:var(--ink-muted);font:var(--type-mono)}
.window-body{padding:var(--space-6)}
/* The packet, 46 bytes wide: each field as wide as its bytes, named on hover or focus. Every
   name is in the markup, so a screen reader reads the whole packet in order. */
.packet{position:relative;padding-top:var(--space-8)}
.packet-strip{display:flex;gap:var(--space-0-5);list-style:none;margin:0;padding:0}
.pk{flex:1;min-height:var(--control-touch);border-radius:var(--radius-sm);cursor:default;
  background:var(--accent-soft);transition:background var(--dur-2) var(--ease-out)}
.pk:nth-child(even){background:color-mix(in srgb,var(--accent) 46%,var(--bg))}
.pk:is(:hover,:focus-visible){background:var(--accent)}
.pk-b2{flex:2}.pk-b3{flex:3}.pk-b4{flex:4}.pk-b14{flex:14}
.pk-tip,.packet-caption{position:absolute;left:0;top:0;margin:0;font:var(--type-small);
  transition:opacity var(--dur-2) var(--ease-out)}
.pk-tip{opacity:0;color:var(--ink);pointer-events:none}
.pk:is(:hover,:focus-visible) .pk-tip{opacity:1}
.packet-caption{color:var(--ink-muted)}
.packet:has(.pk:is(:hover,:focus-visible)) .packet-caption{opacity:0}
.packet-ruler{display:flex;justify-content:space-between;margin-top:var(--space-2);
  color:var(--ink-muted);font:var(--type-label)}
/* John's drawings as blueprints: the sheets inverted, light lines on the deep. */
.blueprints{padding-block:var(--space-section);background:var(--bg);color:var(--ink)}
.blueprints .drawings{margin-top:0}
.blueprints .drawing{background:transparent;box-shadow:none}
.blueprints .drawing img{filter:invert(1);mix-blend-mode:screen}
.blueprints .drawing figcaption{color:var(--ink)}
.reading{list-style:none;padding:0;columns:2 16rem}
"""
