"""Content components: bento grid, cards, photo overlays, drawings, steps, spec rows, tables, callouts, team, chips."""

CSS = """/* ── Grid / bento ─────────────────────────────────────────────────────────── */
.bento{display:grid;grid-template-columns:repeat(6,1fr);gap:var(--space-6)}
.bento>*{grid-column:span 6}
@media(min-width:640px){
  .col-2{grid-column:span 2}.col-4{grid-column:span 4}
}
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

/* ── A day on the buoy (Home) ─────────────────────────────────────────────── */
/* One 24-hour chart of scheduled events, not readings (ADR-0020 §9). The rows share hour lines so
   they read as one chart; each strip is a 0–1000 SVG stretched to its row, its strokes kept at
   screen width. Narrow (measured on the chart, no new
   breakpoint), each label sits above its strip. */
.chart{container:chart/inline-size}
.chart-rows{list-style:none;margin:0;padding:0;border-top:1px solid var(--line-strong)}
.chart-row,.chart-axis{display:grid;grid-template-columns:15rem minmax(0,1fr);gap:var(--space-8)}
.chart-row{border-bottom:1px solid var(--line)}
.chart-label{padding-block:var(--space-5)}
.chart-label p{margin:0}
.chart-verb{color:var(--accent)}
.chart-verb span{color:var(--ink-muted)}
.chart-label h3{margin:var(--space-1) 0}
.chart-strip{display:block;width:100%;height:100%;min-height:var(--space-24);overflow:visible}
.chart-strip line{vector-effect:non-scaling-stroke}
.chart-grid{stroke:var(--line)}
.day-wake,.day-clip{stroke:var(--accent)}
.day-send{stroke:var(--ink)}
/* About's roadmap on the same system: shorter rows, a bar per phase, one line at today. */
.roadmap .chart-label{padding-block:var(--space-3)}
.roadmap .chart-strip{min-height:var(--space-12)}
.rm-done{stroke:var(--ink-muted)}.rm-active,.rm-today{stroke:var(--accent)}.rm-planned{stroke:var(--line)}
.is-now h3,.chart-now{color:var(--accent)}
.chart-axis{padding-top:var(--space-3)}
.chart-axis div{display:flex;justify-content:space-between}
@container chart (max-width:40rem){
  .chart-row,.chart-axis{grid-template-columns:minmax(0,1fr);gap:0}
  .chart-label{padding-bottom:var(--space-2)}
  .chart-strip{min-height:var(--space-16)}
  .chart-axis>span,.roadmap .chart-axis div span:nth-child(even){display:none}
}

/* ── Spec / definition rows ───────────────────────────────────────────────── */
.spec{border-top:1px solid var(--line);margin:0}
.spec-row{display:grid;grid-template-columns:minmax(9rem,14rem) minmax(0,1fr);gap:var(--space-2) var(--space-8);
  padding:var(--space-4) 0;border-bottom:1px solid var(--line);align-items:baseline}
.spec-row dt{color:var(--ink);font:var(--type-label);letter-spacing:var(--track-caps);text-transform:uppercase}
.spec-row dd{margin:0;overflow-wrap:anywhere;color:var(--ink-muted)}
/* A list too narrow for the term track beside its value stacks them. Measured on the list's own
   width, not the viewport: the term track fills to its 14rem maximum before the value gets any
   space, so two tracks need 14rem, the 2rem gap and a 12rem value: 28rem. Below that the rows
   stack. */
.spec{container:spec/inline-size}
@container spec (max-width:28rem){.spec-row{grid-template-columns:1fr;gap:var(--space-1)}}
@media(max-width:639px){.spec-row{grid-template-columns:1fr;gap:var(--space-1)}}

/* ── Data table ───────────────────────────────────────────────────────────── */

/* ── Quote / callout ──────────────────────────────────────────────────────── */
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
/* A discipline tag is the console's tag: its small corner, not a pill (David, 2026-12-11). */
.member .disc{display:inline-block;
  text-transform:uppercase;color:var(--ink-muted);border:1px solid var(--line);
  border-radius:var(--radius-sm);padding:var(--space-0-5) var(--space-2);margin-bottom:var(--space-4);font:var(--type-label);letter-spacing:var(--track-caps)}
.member p{color:var(--ink-muted);margin:0;font:var(--type-body)}
/* Footer email icon */
.footer-social{display:flex;gap:var(--space-4);margin-top:var(--space-6)}
.footer-social a{color:var(--ink-muted);display:inline-flex;transition:color var(--dur-2) var(--ease-out);min-width:var(--control-sm);min-height:var(--control-sm);align-items:center;justify-content:center}
.footer-social a:hover{color:var(--accent)}
.footer-social svg{width:20px;height:20px}


"""
