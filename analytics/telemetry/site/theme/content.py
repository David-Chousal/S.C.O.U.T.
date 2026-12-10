"""Content components: bento grid, cards, photo overlays, drawings, steps, spec rows, tables, callouts, team, chips."""

CSS = """/* ── Grid / bento ─────────────────────────────────────────────────────────── */
.bento{display:grid;grid-template-columns:repeat(6,1fr);gap:var(--space-6)}
.bento>*{grid-column:span 6}
@media(min-width:640px){
  .col-2{grid-column:span 2}.col-3{grid-column:span 3}.col-4{grid-column:span 4}
}
.card-glyph{width:34px;height:34px;color:var(--accent);margin-bottom:var(--space-4)}
.feature-plain h3{margin-bottom:var(--space-2)}
.feature-plain p{color:var(--ink-muted);margin-bottom:0}
.feature-plain .card-glyph{margin-bottom:var(--space-4)}
.feature-plain .kicker{
  text-transform:uppercase;color:var(--ink-muted);margin-bottom:var(--space-2);font:var(--type-label);letter-spacing:var(--track-caps)}
/* Sticky split - a heading column that holds still beside a column that scrolls past it.
   Science "Listening to the reef".
   The heading is only sticky on wide screens; below the breakpoint
   the two columns collapse into one ordinary stack, heading first. Layout only, no motion:
   nothing here is scroll-driven, so every entry is visible without JavaScript. */
.sticky-split{display:grid;gap:var(--space-8)}
/* The grid column sets the heading's width; .head-block's own 56ch cap would fight it, and a
   `ch` cap here resolves against the block's 1rem font, not the h2's, so it lands far too narrow. */
.sticky-split-head .head-block{max-width:none}
.sticky-split-head .lead{max-width:30rem}
.sticky-split-body>*+*{margin-top:var(--space-8);
  padding-top:var(--space-8);border-top:1px solid var(--line)}
.sticky-split-body p{max-width:54ch}
.sticky-split-body .textlink{margin-top:var(--space-4)}
@media(min-width:1024px){
  .sticky-split{grid-template-columns:repeat(2,minmax(0,1fr));
    gap:var(--space-16);align-items:start}
  /* Clears the sticky top bar, then the console's block gap. */
  .sticky-split-head{position:sticky;top:calc(var(--topbar) + var(--space-8))}
}

/* ── Photograph overlay: the scrim under a figure's caption (Science) ── */
.pill-scrim{position:absolute;inset:0;z-index:1;
  background:linear-gradient(180deg,transparent 45%,color-mix(in srgb,var(--scrim-image) 62%,transparent))}
/* ── Credits: each photograph as a card, its place on the site, photographer and licence ── */
.credit-grid{display:grid;gap:var(--space-8) var(--space-6);
  grid-template-columns:repeat(auto-fill,minmax(min(100%,16rem),1fr))}
.credit{margin:0}
.credit-media{aspect-ratio:3/2;overflow:hidden;border-radius:var(--radius-md)}
.credit-media img{width:100%;height:100%;object-fit:cover}
.credit p{margin:0}
/* ── Mechanical drawings (Buoy) — John's CAD prints, framed on the white ground ─── */
.drawings{margin-top:var(--space-8)}
.drawings-head{margin-bottom:var(--space-6)}
.drawings-head h2{margin-top:var(--space-2)}
.drawings-sub{color:var(--ink-muted);margin:var(--space-2) 0 0;max-width:58ch;font:var(--type-body)}
/* Five prints: two across on a phone, five on a wide screen, by their own width. The turbidity
   sheet is a shorter page; letterbox it so every caption lines up. */
.drawing-grid{display:grid;gap:var(--space-4);
  grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr))}
.drawing-grid .drawing img{aspect-ratio:1650/2550;object-fit:contain}
/* .drawing is a <figure>; its UA margin is handled by the scoped `main figure{margin:0}` reset. */
.drawing{background:var(--surface);border-radius:var(--radius-md);overflow:hidden;
  box-shadow:var(--shadow-float);transition:border-color var(--dur-2) var(--ease-out);border:1px solid var(--line)}
.drawing:hover{border-color:var(--line-strong)}
.drawing img{width:100%;height:auto;display:block}
.drawing figcaption{padding:var(--space-3) var(--space-4) var(--space-4);border-top:1px solid var(--line);
  color:var(--ink);font:var(--type-small-medium)}


/* The slot rule as a divider: the schedule only, every tick hollow. */
.slot-divider{display:grid;gap:var(--space-2);padding-block:var(--space-8) 0}
.slot-divider svg{display:block;width:100%;height:24px}
.slot-divider .base{stroke:var(--line-strong);stroke-width:1;vector-effect:non-scaling-stroke}
.slot-divider .sched{fill:var(--bg);stroke:var(--ink-muted);stroke-width:1.5;
  vector-effect:non-scaling-stroke}
.spec-block dd{color:var(--ink);font:var(--type-body-medium);font-variant-numeric:tabular-nums}
/* ── Steps ────────────────────────────────────────────────────────────────── */
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
  gap:var(--space-8);counter-reset:step}
.step{position:relative;padding-top:var(--space-8)}
.step::before{counter-increment:step;content:"0" counter(step);position:absolute;top:0;left:0;color:var(--accent);
  font:var(--type-label);letter-spacing:var(--track-caps);text-transform:uppercase;font-variant-numeric:tabular-nums}
.step h3{margin-bottom:var(--space-2);font:var(--type-title)}
.step p{color:var(--ink-muted);margin:0}

/* ── Spec / definition rows ───────────────────────────────────────────────── */
.spec{border-top:1px solid var(--line);margin:0}
.spec-row{display:grid;grid-template-columns:minmax(9rem,14rem) minmax(0,1fr);gap:var(--space-2) var(--space-8);
  padding:var(--space-4) 0;border-bottom:1px solid var(--line);align-items:baseline}
.spec-row dt{color:var(--ink);font:var(--type-label);letter-spacing:var(--track-caps);text-transform:uppercase}
.spec-row dd{margin:0;overflow-wrap:anywhere;color:var(--ink-muted)}
/* A list too narrow for the term track beside its value stacks them. Measured on the list's own
   width, not the viewport: About's institution spec is a .col-3, 284 px wide at 640 px (its values
   wrapped to 28 px), 368 px at 1024 px and 496 px at 1280 px. The term track fills to its 14rem
   maximum before the value gets any space, so two tracks need 14rem, the 2rem gap and a 12rem
   value: 28rem. Below that (every .col-2, 181 to 323 px) the rows stack. */
.spec{container:spec/inline-size}
@container spec (max-width:28rem){.spec-row{grid-template-columns:1fr;gap:var(--space-1)}}
/* The About timeline: phase tag, name, window, status chip on one row from 640 px. */
.spec-row.spec-row-timeline{grid-template-columns:6rem minmax(0,1fr) auto auto;gap:var(--space-4)}
.spec-row-timeline dd:nth-of-type(2){text-align:right}
@media(max-width:639px){.spec-row{grid-template-columns:1fr;gap:var(--space-1)}
  /* The timeline's four columns ran past a 375 px screen: window and phase wrap under the name. */
  .spec-row.spec-row-timeline{grid-template-columns:6rem minmax(0,1fr)}
  .spec-row-timeline dd:nth-of-type(2){grid-column:2;text-align:left}
  .spec-row-timeline dd:nth-of-type(3){grid-column:2}}

/* ── Data table ───────────────────────────────────────────────────────────── */

/* ── Quote / callout ──────────────────────────────────────────────────────── */
.callout{border-left:2px solid var(--accent);padding:var(--space-1) 0 var(--space-1) var(--space-6);color:var(--ink-muted)}
.quote{
  color:var(--ink);max-width:20ch;margin:0;font:var(--type-brand-heading);letter-spacing:var(--track-tight)}
/* ── Team ─────────────────────────────────────────────────────────────────── */
.team{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:var(--space-6)}
/* Card is a link: a floating card from a set (ADR-0020 §7). Hover darkens its hairline; nothing
   lifts or rotates. */
.member{display:block;color:inherit;text-decoration:none;background:var(--surface);
  border-radius:var(--radius-md);position:relative;
  padding:var(--space-6);box-shadow:var(--shadow-float);
  transition:border-color var(--dur-2) var(--ease-out);border:1px solid var(--line)}

.member:hover{border-color:var(--line-strong)}
.member-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:var(--space-5)}
.member .avatar{width:60px;height:60px;border-radius:var(--radius-full);margin:0;object-fit:cover;display:block}
.member-linkedin{color:var(--ink-muted);display:inline-flex;margin-top:var(--space-1);
  transition:color var(--dur-2) var(--ease-out)}
.member:hover .member-linkedin,.member:focus-visible .member-linkedin{color:var(--accent)}
.member-linkedin svg{width:19px;height:19px}
.member h3{margin-bottom:var(--space-1);font:var(--type-title)}
.member .role{color:var(--accent);margin-bottom:var(--space-4);font:var(--type-small-medium)}
.member .disc{display:inline-block;
  text-transform:uppercase;color:var(--ink-muted);border:1px solid var(--line);
  border-radius:var(--radius-full);padding:var(--space-1) var(--space-3);margin-bottom:var(--space-4);font:var(--type-label);letter-spacing:var(--track-caps)}
.member p{color:var(--ink-muted);margin:0;font:var(--type-body)}
/* Footer email icon */
.footer-social{display:flex;gap:var(--space-4);margin-top:var(--space-6)}
.footer-social a{color:var(--ink-muted);display:inline-flex;transition:color var(--dur-2) var(--ease-out);min-width:var(--control-sm);min-height:var(--control-sm);align-items:center;justify-content:center}
.footer-social a:hover{color:var(--accent)}
.footer-social svg{width:20px;height:20px}

/* ── Badges: project phases on About, as the console's .sc-badge (not instrument status) ── */
.badge{display:inline-flex;align-items:center;padding:var(--space-0-5) var(--space-2);
  border:1px solid var(--line-strong);border-radius:var(--radius-sm);color:var(--ink);
  font:var(--type-label);letter-spacing:var(--track-caps);text-transform:uppercase;white-space:nowrap}
.badge-solid{border-color:var(--ink);background:var(--ink);color:var(--bg)}
.badge-muted{border-color:var(--line);color:var(--ink-muted)}

"""
