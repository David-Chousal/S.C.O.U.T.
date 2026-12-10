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
/* Science: the bleached coral is white right under the type, so its scrim reaches higher. */
#bleaching::after{background:linear-gradient(0deg,color-mix(in srgb,var(--scrim-image) 92%,transparent),transparent 80%)}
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
/* Hero: Test Assembly 10, rendered from its CAD, on one flat dark ground (David found the
   tinted gradient and the glow behind the render tacky). Pulled up under the sticky header, as
   Home's hero is, so the header floats clear over it (theme/hero.py). */
/* A page's opening scene, pulled up under the sticky header so the header floats clear over it
   (Buoy, Science; Home's hero does the same in theme/hero.py). */
.scene-top{margin-top:calc(var(--topbar) * -1);padding-top:var(--topbar)}
.scene-top h1{font:var(--type-brand-title);letter-spacing:var(--track-brand-title)}
.buoy-hero{align-items:center;background:var(--scrim-image)}
.buoy-hero .scene-media{display:flex;justify-content:flex-end;align-items:center;
  padding:var(--space-16) var(--space-8) var(--space-8)}
.buoy-hero .scene-text{max-width:min(var(--measure),36rem)}
.buoy-render{position:relative;width:auto;height:auto;max-height:min(72%,38rem);max-width:44%}
/* Narrow heroes (a phone) put the render in the top half and the text at the foot. Measured on
   the hero itself; the rules are scoped to beat the base ones above at any order. */
.buoy-hero{container:buoy-hero/inline-size}
@container buoy-hero (max-width:40rem){
  .buoy-hero .scene-inner{align-self:flex-end;padding-bottom:var(--space-8)}
  .buoy-hero .scene-media{justify-content:center;align-items:flex-start}
  .buoy-hero .buoy-render{max-height:42%;max-width:88%}
}
/* The pinned sequence: the stage holds still while Test Assembly 10 comes apart one part at a
   time and its line in the list lights. The layers are renders of the real parts from one
   orthographic camera, drawn apart to scale; each starts where the part sits assembled
   (31.7% lower for the cap and stack, 13.8% higher for the pod: 230 mm and 100 mm). The float
   is two layers, cut through its axis, with the stack and cap painted between them, so they
   rise out of its opening instead of from behind it. Rests apart with every line lit. */
.explode-scroll{container:explode/inline-size;view-timeline:--explode block}
.explode-stage{position:sticky;top:var(--topbar);display:grid;align-content:center;
  gap:var(--space-6) var(--space-8);min-height:calc(100svh - var(--topbar));
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding-block:var(--space-6)}
.explode-text{display:contents}
.explode-text .head-block{grid-column:1/-1}
.explode-art{grid-column:2;grid-row:2/4;align-self:center;position:relative;width:100%;
  max-width:calc(68svh * 1100 / 2400);aspect-ratio:1100/2400;margin-inline:auto}
.ex-layer{position:absolute;inset:0;width:100%;height:100%}
.ex-steps{list-style:none;margin:0;padding:0;display:grid;gap:var(--space-5);counter-reset:part}
.ex-step{display:grid;grid-template-columns:var(--space-8) minmax(0,1fr)}
.ex-step::before{counter-increment:part;content:"0" counter(part);grid-row:span 2;
  color:var(--accent);font:var(--type-label)}
.ex-step b{color:var(--ink);font:var(--type-body-medium)}
.ex-step span{color:var(--ink-muted);font:var(--type-small)}
/* A phone: one column, the buoy large in the middle and the part's line under it. */
@container explode (max-width:48rem){
  .explode-stage{grid-template-columns:minmax(0,1fr);align-content:start;gap:var(--space-4);
    padding-block:var(--space-4)}
  .explode-text .head-block,.explode-art,.ex-steps{grid-column:1}
  .explode-art{grid-row:2;max-width:calc(55svh * 1100 / 2400)}
  .ex-steps{grid-row:3}
}
@supports (animation-timeline:view()){
  @media (prefers-reduced-motion:no-preference){
    /* The scroll it plays over; without the animation the stage is not pinned for nothing. */
    .explode-scroll{height:260vh}
    .ex-layer,.ex-step{animation:linear both;animation-timeline:--explode}
    .ex-step{animation-name:fx-step}
    .ex-cap{animation-name:ex-cap}.ex-stack{animation-name:ex-stack}.ex-pod{animation-name:ex-pod}
    .ex-cap,.ex-step:nth-child(1){animation-range:contain 6% contain 24%}
    .ex-stack,.ex-step:nth-child(2){animation-range:contain 24% contain 44%}
    .ex-step:nth-child(3){animation-range:contain 44% contain 60%}
    .ex-pod,.ex-step:nth-child(4){animation-range:contain 60% contain 78%}
    @keyframes ex-cap{from{transform:translateY(31.7%)}}
    @keyframes ex-stack{from{transform:translateY(31.7%)}}
    @keyframes ex-pod{from{transform:translateY(-13.8%)}}
    /* On a phone the four lines share one place and only the moving part's line shows, so the
       stage fits the screen; the last one stays. */
    @container explode (max-width:48rem){
      .explode-scroll{height:220vh}
      .ex-step{grid-area:1/1}
      .ex-step:nth-child(1){animation-name:ex-line-first}
      .ex-step:nth-child(2),.ex-step:nth-child(3){animation-name:ex-line}
      .ex-step:nth-child(4){animation-name:ex-line-last}
    }
    @keyframes ex-line-first{0%,80%{opacity:1}100%{opacity:0}}
    @keyframes ex-line{0%{opacity:0}20%,80%{opacity:1}100%{opacity:0}}
    @keyframes ex-line-last{0%{opacity:0}20%,100%{opacity:1}}
  }
}
/* Overview: the line beside a dial of one day on the buoy (a tick for every wake, a mark for each
   send), then the spec sheet in labelled columns, SpaceX's way (David, 2026-12-10). */
.overview{display:grid;align-items:center;gap:var(--space-12) var(--space-16);
  grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr))}
.overview-text .lead{margin:var(--space-4) 0}
/* A figure drawn in currentColor (the Buoy dial, the Science scatter): .a is the accent, .n ink. */
.plot{margin:0;justify-self:center;width:min(100%,22rem);text-align:center;color:var(--ink-muted);font:var(--type-label)}
.plot svg{display:block;width:100%;height:auto;overflow:visible}
.plot text{stroke:none}
.plot .a{color:var(--accent)}.plot .n{fill:var(--ink);font:var(--type-brand-heading)}
/* ── Science (ADR-0021, plan step 4) ─────────────────────────────────────────── */
/* Degree heating weeks: the sliders beside the result, the alert tiers in NOAA's colours below. */
.dhw{display:grid;gap:var(--space-8) var(--space-12);
  grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))}
.dhw-controls{display:grid;gap:var(--space-6)}
.dhw-ctl{display:grid;grid-template-columns:1fr auto;gap:var(--space-2) var(--space-4);color:var(--ink-muted);font:var(--type-small)}
.dhw-ctl output{color:var(--ink);font:var(--type-mono)}
.dhw-ctl input{grid-column:1/-1}
.dhw input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:var(--space-6);margin:0;cursor:pointer;background:
  linear-gradient(var(--accent),var(--accent)) 0 50%/50% 2px no-repeat,
  linear-gradient(var(--line),var(--line)) 0 50%/100% 1px no-repeat}
.dhw input::-webkit-slider-thumb{-webkit-appearance:none;width:var(--space-4);height:var(--space-4);border-radius:var(--radius-full);
  background:var(--bg);border:2px solid var(--ink)}
.dhw input::-moz-range-thumb{box-sizing:border-box;width:var(--space-4);height:var(--space-4);border-radius:var(--radius-full);
  background:var(--bg);border:2px solid var(--ink)}
.dhw-num{margin:0;color:var(--ink);font:var(--type-brand-title);letter-spacing:var(--track-brand-title)}
.dhw-level{display:flex;align-items:center;gap:var(--space-2);margin:var(--space-2) 0 0;color:var(--ink);font:var(--type-body-medium)}
.dhw-swatch{width:var(--space-3);height:var(--space-3);border-radius:var(--radius-full)}
.dhw-scale{grid-column:1/-1;position:relative;padding-bottom:var(--space-6)}
.dhw-tiers{display:flex;gap:var(--space-0-5);list-style:none;margin:0;padding:0}
.dhw-tiers li{position:relative;flex:1;height:var(--space-2)}
.dhw-tiers li:not([data-on]){background-image:linear-gradient(var(--scrim),var(--scrim))}
.dhw-tiers span{position:absolute;top:var(--space-3);color:var(--ink-muted);font:var(--type-label)}
.dhw-mark{position:absolute;inset:calc(var(--space-1) * -1) 0 auto;height:var(--space-4);
  transition:transform var(--dur-3) var(--ease-out)}
.dhw-mark::before{content:"";position:absolute;width:2px;height:100%;transform:translateX(-50%);background:var(--ink)}
[data-tier=alert-nostress]{background:var(--alert-nostress)}[data-tier=alert-watch]{background:var(--alert-watch)}
[data-tier=alert-warning]{background:var(--alert-warning)}[data-tier=alert-alert1]{background:var(--alert-alert1)}
[data-tier=alert-alert2]{background:var(--alert-alert2)}[data-tier=alert-alert3]{background:var(--alert-alert3)}
[data-tier=alert-alert4]{background:var(--alert-alert4)}[data-tier=alert-alert5]{background:var(--alert-alert5)}
/* About's roadmap: the phase timeline wider than the other drawn figures, for its labels. */
.roadmap{width:min(100%,30rem)}
/* Updates (ADR-0021 §4): each entry an image beside its date, headline and line, ruled apart;
   Home shows the newest three as tiles. The images are 3:2, so they hold their box before load. */
.updates{display:grid;gap:var(--space-12)}
.update{display:grid;gap:var(--space-6) var(--space-12);align-items:center;
  grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))}
.update+.update{padding-top:var(--space-12);border-top:1px solid var(--line)}
.update img,.tile img{display:block;width:100%;height:auto;border-radius:var(--radius-md)}
.tiles{display:grid;gap:var(--space-8) var(--space-6);grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))}
.tile{display:grid;gap:var(--space-3);align-content:start;color:var(--ink)}
.tile .eyebrow{margin:var(--space-2) 0 0}
.tile:hover h3{text-decoration:underline}
/* What the buoy hears: the spectrogram with its three bands marked over it. */
.spectro{position:relative;margin:0}
.spectro img{display:block;width:100%;height:auto;min-height:calc(var(--space-24) * 2.5);object-fit:cover;border-radius:var(--radius-sm)}
.spectro-bands{position:absolute;inset:0;width:100%;height:100%}
/* Each label at the middle of its band (the image's aspect never changes; edges: science.BANDS). */
.window-dark .band-label{position:absolute;right:var(--space-3);transform:translateY(-50%);padding:var(--space-0-5) var(--space-2);border-radius:var(--radius-full);background:color-mix(in srgb,var(--scrim-image) 72%,transparent);color:var(--on-image);font:var(--type-label)}
.band-label:nth-of-type(1){top:25.2%}.band-label:nth-of-type(2){top:59.4%}.band-label:nth-of-type(3){top:87.2%}
.spec-sheet{display:grid;gap:var(--space-8) var(--space-6);margin-top:var(--space-12);padding-top:var(--space-8);
  border-top:1px solid var(--line);grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr))}
.spec-group dl{display:grid;gap:var(--space-4);margin:0}
.spec-group dd{margin:0}
/* A two-column spec list, values right-aligned (Credits). */
.spec-tight .spec-row{grid-template-columns:minmax(0,1fr) auto}
.spec-tight dd{text-align:right;color:var(--ink)}
/* A product window (after Linear): a bar with an optional action over the thing itself, and an
   optional footer. Dark windows take the image ground's tokens (shared in hero.py). */
.window{margin:0;overflow:hidden;background:var(--surface);border:1px solid var(--line);
  border-radius:var(--radius-md);box-shadow:var(--shadow-float)}
.window-dark{background:var(--bg)}
.window-bar{display:flex;align-items:center;gap:var(--space-4);padding:var(--space-2) var(--space-4);
  background:var(--surface-sunken);border-bottom:1px solid var(--line)}
/* Three decorative dots, drawn as a graphic, not text. */
.window-dots{flex:none;width:calc(var(--space-3) * 3);height:var(--space-3);background:radial-gradient(
  circle,var(--line-strong) 0 30%,transparent 36%) 0 50%/var(--space-3) var(--space-3) repeat-x}
.window-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  color:var(--ink-muted);font:var(--type-mono)}
.window-body{padding:var(--space-6)}
.window-foot{padding:var(--space-5) var(--space-6);background:var(--surface-sunken);
  border-top:1px solid var(--line)}
.metrics{display:grid;gap:var(--space-4) var(--space-8);margin:0;
  grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr))}
.metrics dt{color:var(--ink);font:var(--type-title)}
.metrics dd{margin:var(--space-1) 0 0;color:var(--ink-muted);font:var(--type-small)}
/* A phone-width window keeps its content wide: less padding, and the footer's figures as rows,
   the number beside its line instead of over it. */
.window{container:window/inline-size}
@container window (max-width:36rem){
  .window-body{padding:var(--space-4)}
  .window-foot{padding:var(--space-4)}
  .metrics{gap:var(--space-3)}
  .metrics>div{display:grid;grid-template-columns:var(--space-16) minmax(0,1fr);gap:var(--space-3);align-items:baseline}
  .metrics dd{margin:0}
}
/* The packet inspector: the selected field's name, value and bytes beside the hex dump, the
   proportional strip below. Each strip key names its field for assistive tech. */
.inspector{display:grid;gap:var(--space-6) var(--space-8);
  grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))}
/* The hidden copy packet.js measures every field's detail in, to hold the pane at its tallest. */
.pk-probe{position:absolute;visibility:hidden;pointer-events:none}
.pk-detail{box-sizing:border-box}
.pk-name{margin:0;color:var(--ink-muted);font:var(--type-label);letter-spacing:var(--track-caps);
  text-transform:uppercase}
.pk-value{margin:var(--space-2) 0 var(--space-3);color:var(--ink);font:var(--type-brand-heading);
  letter-spacing:var(--track-tight)}
.pk-meta{margin:0;color:var(--ink-muted);font:var(--type-mono)}
.pk-meta code{padding:0;background:none;color:var(--ink)}
.pk-meaning{margin:var(--space-2) 0 0;color:var(--ink-muted);font:var(--type-small)}
.pk-hex{display:grid;grid-template-columns:auto repeat(8,minmax(0,1fr));align-content:start;
  gap:var(--space-1);color:var(--ink-muted);font:var(--type-mono)}
.pk-off{padding-right:var(--space-2);color:var(--ink-muted)}
.pk-byte{text-align:center;border-radius:var(--radius-sm);
  transition:background var(--dur-2) var(--ease-out),color var(--dur-2) var(--ease-out)}
.pk-byte.on{background:var(--accent);color:var(--on-accent)}
.packet-strip{grid-column:1/-1;display:flex;gap:var(--space-0-5);list-style:none;margin:0;padding:0}
.pk{flex:1;min-height:var(--control-touch);border-radius:var(--radius-sm);cursor:pointer;
  background:color-mix(in srgb,var(--accent) 34%,var(--bg));
  transition:background var(--dur-2) var(--ease-out)}
.pk:nth-child(even){background:color-mix(in srgb,var(--accent) 22%,var(--bg))}
.pk:is(:hover,:focus-visible){background:color-mix(in srgb,var(--accent) 60%,var(--bg))}
.pk.on{background:var(--accent)}
.pk-b2{flex:2}.pk-b3{flex:3}.pk-b4{flex:4}.pk-b14{flex:14}
.pk-label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);
  white-space:nowrap}
.packet-ruler{grid-column:1/-1;display:flex;justify-content:space-between;margin-top:calc(var(--space-4) * -1);
  color:var(--ink-muted);font:var(--type-label)}
/* John's drawings as blueprints: the sheets inverted, light lines on the deep. */
.blueprints{padding-block:var(--space-section);background:var(--bg);color:var(--ink)}
.blueprints .drawings{margin-top:0}
.blueprints .drawing{background:transparent;box-shadow:none}
.blueprints .drawing img{filter:invert(1);mix-blend-mode:screen}
.blueprints .drawing figcaption{color:var(--ink)}
.reading{list-style:none;padding:0;columns:2 16rem}
"""
