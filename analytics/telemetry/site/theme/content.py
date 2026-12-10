"""Content components: bento grid, cards, pills, carousel, drawings, steps, spec rows, tables, callouts, team, chips."""

CSS = """/* ── Grid / bento ─────────────────────────────────────────────────────────── */
.bento{display:grid;grid-template-columns:repeat(6,1fr);gap:var(--space-6)}
.bento>*{grid-column:span 6}
@media(min-width:640px){
  .col-2{grid-column:span 2}.col-3{grid-column:span 3}.col-4{grid-column:span 4}
}
.card-glyph{width:34px;height:34px;color:var(--color-accent);margin-bottom:var(--space-4)}
.feature-plain h3{margin-bottom:var(--space-2)}
.feature-plain p{color:var(--color-text-muted);margin-bottom:0}
.feature-plain .card-glyph{margin-bottom:var(--space-4)}
.feature-plain .kicker{
  text-transform:uppercase;color:var(--color-text-subtle);margin-bottom:var(--space-2);font:var(--type-label);letter-spacing:var(--track-caps)}
/* Sticky split - a heading column that holds still beside a column that scrolls past it.
   Home "What it measures", Technology "The subsystems", Science "Listening to the reef".
   The heading is only sticky on wide screens; below the breakpoint
   the two columns collapse into one ordinary stack, heading first. Layout only, no motion:
   nothing here is scroll-driven, so every entry is visible without JavaScript. */
.sticky-split{display:grid;gap:var(--space-8)}
/* The grid column sets the heading's width; .head-block's own 56ch cap would fight it, and a
   `ch` cap here resolves against the block's 1rem font, not the h2's, so it lands far too narrow. */
.sticky-split-head .head-block{max-width:none}
.sticky-split-head .lead{max-width:30rem}
.sticky-split-body>*+*{margin-top:var(--space-8);
  padding-top:var(--space-8);border-top:1px solid var(--color-line)}
.sticky-split-body p{max-width:54ch}
.sticky-split-body .textlink{margin-top:var(--space-4)}
@media(min-width:1024px){
  .sticky-split{grid-template-columns:repeat(2,minmax(0,1fr));
    gap:var(--space-16);align-items:start}
  /* Clears the sticky top bar, then the console's block gap. */
  .sticky-split-head{position:sticky;top:calc(var(--topbar) + var(--space-8))}
}

/* ── Pill image cards ─────────────────────────────────────────────────────── */
/* Four pills across, on the standard content width so the section lines up with the ones above
   and below. Explicit 4-up (not auto-fit, which spawned a phantom 5th column) with a tight gap. */
.pill{position:relative;width:100%;border-radius:var(--radius-md);overflow:hidden;isolation:isolate;
  aspect-ratio:6/8;background:var(--color-canvas-sunken);box-shadow:var(--shadow-float);
  transition:border-color var(--dur-2) var(--ease-out);border:1px solid var(--line)}
.pill.wide{aspect-ratio:1/1}
.pill:hover{border-color:var(--line-strong)}
.pill img,.pill svg.atmos{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  z-index:0}
.pill-scrim{position:absolute;inset:0;z-index:1;
  background:linear-gradient(180deg,transparent 45%,color-mix(in srgb,var(--scrim-image) 62%,transparent))}
.pill-cap{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:var(--space-5) var(--space-5);color:var(--on-image)}
.pill-cap b{display:block;font:var(--type-title)}
.pill-cap span{display:block;color:var(--on-image-muted);
  margin-top:var(--space-1);font:var(--type-small)}
.pill-credit{position:absolute;top:0.8rem;right:1rem;z-index:2;
  color:var(--on-image);text-align:right;max-width:72%;font:var(--type-small);background:color-mix(in srgb,var(--scrim-image) 62%,transparent);padding:var(--space-1) var(--space-2);border-radius:var(--radius-sm)}
.pill-credit a{color:inherit;text-decoration:underline;text-underline-offset:2px}
/* Carousel (Home "The nearshore zone") — native scroll-snap; each .pill is a slide.
   Without JS the track is still a scrollable, snapping strip; carousel.js adds arrows + dots. */
.carousel-viewport{position:relative}
.carousel-track{display:flex;gap:var(--space-3);overflow-x:auto;scroll-snap-type:x mandatory;
  scroll-behavior:smooth;scrollbar-width:none;-ms-overflow-style:none;padding:var(--space-1) var(--space-0-5) var(--space-2)}
.carousel-track::-webkit-scrollbar{display:none}
/* Every slide (photo pill or CAD sheet) shares the breakpoints: one, two, then three across. */
.carousel-track>*{flex:0 0 82%;scroll-snap-align:center}
@media(min-width:640px){.carousel-track>*{flex-basis:calc(50% - 6px)}}
@media(min-width:1024px){.carousel-track>*{flex-basis:calc(33.333% - 8px)}}
.carousel-arrow{position:absolute;top:50%;transform:translateY(-50%);z-index:3;
  width:44px;height:44px;border-radius:var(--radius-full);border:none;cursor:pointer;color:var(--color-text);
  background:color-mix(in srgb,var(--color-surface) 86%,transparent);box-shadow:var(--shadow-1);
  -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:grid;place-items:center;
  transition:opacity var(--dur-2) var(--ease-out),transform var(--dur-3) var(--ease-out)}
.carousel-prev{left:-10px}.carousel-next{right:-10px}
.carousel-arrow:hover{transform:translateY(-50%) scale(1.06)}
.carousel-arrow svg{width:20px;height:20px}
.carousel-arrow[disabled]{opacity:0;pointer-events:none}
/* Each dot is a 24 × 24 target (WCAG 2.5.8) drawing an 8 px dot, edged at 3:1 so an unselected
   dot is still visible against the sand. */
.carousel-dots{display:flex;justify-content:center;gap:0;margin-top:var(--space-5)}
.carousel-dot{width:var(--control-sm);height:var(--control-sm);padding:0;border:none;background:none;cursor:pointer;
  display:grid;place-items:center}
.carousel-dot::before{content:"";width:8px;height:8px;border-radius:var(--radius-full);
  background:var(--color-line-strong);
  transition:background var(--dur-2) var(--ease-out),transform var(--dur-3) var(--ease-out)}
.carousel-dot[aria-current="true"]::before{background:var(--color-accent);transform:scale(1.3)}
@media(prefers-reduced-motion:reduce){.carousel-track{scroll-behavior:auto}}
/* Full-bleed variant: spans the page width; slides get edge padding, arrows inset. */
.carousel-full{margin-block:var(--space-6) 0;max-width:var(--content-wide);margin-inline:auto}
.carousel-full .carousel-track{padding-inline:var(--space-6)}
.carousel-full .carousel-prev{left:clamp(10px,2.5vw,32px)}
.carousel-full .carousel-next{right:clamp(10px,2.5vw,32px)}

/* ── Mechanical drawings gallery (home) — John's CAD prints, framed on the sand ─── */
.drawings{margin-top:var(--space-8)}
.drawings-head{margin-bottom:var(--space-6)}
.drawings-head h3{margin-top:var(--space-2)}
.drawings-sub{color:var(--color-text-muted);margin:var(--space-2) 0 0;max-width:58ch;font:var(--type-body)}
/* Only the Rev A electrical schematic still uses the grid (one large card); the printed parts are a carousel. */
.drawings-grid{display:grid;gap:var(--space-5)}
/* Printed-parts carousel: the CAD sheets as slides. */
/* The turbidity sheet is a shorter page; letterbox it so every caption lines up. */
.carousel-track>.drawing img{aspect-ratio:1650/2550;object-fit:contain}
/* .drawing is a <figure>; its UA margin is handled by the scoped `main figure{margin:0}` reset. */
.drawing{background:var(--surface);border-radius:var(--radius-md);overflow:hidden;
  box-shadow:var(--shadow-float);transition:border-color var(--dur-2) var(--ease-out);border:1px solid var(--line)}
.drawing:hover{border-color:var(--line-strong)}
.drawing img{width:100%;height:auto;display:block}
.drawing figcaption{padding:var(--space-3) var(--space-4) var(--space-4);border-top:1px solid var(--color-line);
  color:var(--color-text);font:var(--type-small-medium)}


/* The slot rule as a divider: the schedule only, every tick hollow. */
.slot-divider{display:grid;gap:var(--space-2);padding-block:var(--space-8) 0}
.slot-divider svg{display:block;width:100%;height:24px}
.slot-divider .base{stroke:var(--color-line-strong);stroke-width:1;vector-effect:non-scaling-stroke}
.slot-divider .sched{fill:var(--color-canvas);stroke:var(--color-text-subtle);stroke-width:1.5;
  vector-effect:non-scaling-stroke}
.spec-block dd{color:var(--color-text);font:var(--type-body-medium);font-variant-numeric:tabular-nums}
/* ── Steps ────────────────────────────────────────────────────────────────── */
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
  gap:var(--space-8);counter-reset:step}
.step{position:relative;padding-top:var(--space-8)}
.step::before{counter-increment:step;content:"0" counter(step);position:absolute;top:0;left:0;color:var(--color-accent);
  font:var(--type-label);letter-spacing:var(--track-caps);text-transform:uppercase;font-variant-numeric:tabular-nums}
.step h3{margin-bottom:var(--space-2);font:var(--type-title)}
.step p{color:var(--color-text-muted);margin:0}

/* ── Spec / definition rows ───────────────────────────────────────────────── */
.spec{border-top:1px solid var(--color-line);margin:0}
.spec-row{display:grid;grid-template-columns:minmax(9rem,14rem) minmax(0,1fr);gap:var(--space-2) var(--space-8);
  padding:var(--space-4) 0;border-bottom:1px solid var(--color-line);align-items:baseline}
.spec-row dt{color:var(--color-text);font:var(--type-label);letter-spacing:var(--track-caps);text-transform:uppercase}
.spec-row dd{margin:0;overflow-wrap:anywhere;color:var(--color-text-muted)}
/* A narrow bento column cannot hold the term column beside its value: stack them. */
.col-2 .spec-row{grid-template-columns:1fr;gap:var(--space-1)}
@media(max-width:639px){.spec-row{grid-template-columns:1fr;gap:var(--space-1)}
  /* The timeline's four columns ran past a 375 px screen: window and phase wrap under the name. */
  .spec-row.spec-row-timeline{grid-template-columns:6rem minmax(0,1fr)}
  .spec-row-timeline dd:nth-of-type(2){grid-column:2;text-align:left}
  .spec-row-timeline dd:nth-of-type(3){grid-column:2}}

/* ── Data table ───────────────────────────────────────────────────────────── */

/* ── Quote / callout ──────────────────────────────────────────────────────── */
.callout{border-left:2px solid var(--color-accent);padding:var(--space-1) 0 var(--space-1) var(--space-6);color:var(--color-text-muted)}
.quote{
  color:var(--color-text);max-width:20ch;margin:0;font:var(--type-brand-heading);letter-spacing:var(--track-tight)}
/* ── Team ─────────────────────────────────────────────────────────────────── */
.team{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:var(--space-6)}
/* Card is a link: a floating card from a set (ADR-0020 §7). Hover darkens its hairline; nothing
   lifts or rotates. */
.member{display:block;color:inherit;text-decoration:none;background:var(--color-surface);
  border-radius:var(--radius-md);position:relative;
  padding:var(--space-6);box-shadow:var(--shadow-float);
  transition:border-color var(--dur-2) var(--ease-out);border:1px solid var(--line)}

.member:hover{opacity:1;border-color:var(--line-strong)}
.member-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:var(--space-5)}
.member .avatar{width:60px;height:60px;border-radius:var(--radius-full);margin:0;object-fit:cover;display:block}
.member-linkedin{color:var(--color-text-subtle);display:inline-flex;margin-top:var(--space-1);
  transition:color var(--dur-2) var(--ease-out)}
.member:hover .member-linkedin,.member:focus-visible .member-linkedin{color:var(--color-accent)}
.member-linkedin svg{width:19px;height:19px}
.member h3{margin-bottom:var(--space-1);font:var(--type-title)}
.member .role{color:var(--color-accent);margin-bottom:var(--space-4);font:var(--type-small-medium)}
.member .disc{display:inline-block;
  text-transform:uppercase;color:var(--color-text-subtle);border:1px solid var(--color-line);
  border-radius:var(--radius-full);padding:var(--space-1) var(--space-3);margin-bottom:var(--space-4);font:var(--type-label);letter-spacing:var(--track-caps)}
.member p{color:var(--color-text-muted);margin:0;font:var(--type-body)}
/* Footer email icon */
.footer-social{display:flex;gap:var(--space-4);margin-top:var(--space-6)}
.footer-social a{color:var(--color-text-subtle);display:inline-flex;transition:color var(--dur-2) var(--ease-out);min-width:var(--control-sm);min-height:var(--control-sm);align-items:center;justify-content:center}
.footer-social a:hover{color:var(--color-accent);opacity:1}
.footer-social svg{width:20px;height:20px}

/* ── Chips ────────────────────────────────────────────────────────────────── */
.chip{display:inline-flex;align-items:center;gap:var(--space-2);padding:var(--space-1) var(--space-3);border-radius:var(--radius-full);
  color:var(--color-text-subtle);background:color-mix(in srgb,currentColor 12%,var(--color-surface));font:var(--type-small-medium)}
.chip::before{content:"";width:0.5rem;height:0.5rem;border-radius:var(--radius-full);background:currentColor}
.chip.ok{color:var(--alert-nostress-text)}.chip.info{color:var(--color-accent)}

"""
