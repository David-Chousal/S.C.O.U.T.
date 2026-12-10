"""Layout utilities on the space scale, emitted last so they win over component defaults.

They replace the static inline ``style=""`` attributes the page builders used to carry.
"""

CSS = """
/* ── Utilities ── */
.stack-3{margin-top:var(--space-3)}
.stack-4{margin-top:var(--space-4)}.stack-5{margin-top:var(--space-6)}
.stack-6{margin-top:var(--space-8)}.stack-7{margin-top:var(--space-12)}
.stack-section{margin-top:var(--space-section)}
.align-start{align-items:start}.align-center{align-items:center}
.flush{margin:0}.flush-x{padding-inline:0}
.refs{overflow-wrap:anywhere}
.ratio-16-9{aspect-ratio:16/9}
.cta-title{max-width:20ch;margin-inline:auto}
.live-band{gap:var(--space-6) var(--space-8)}
.live-note{margin:var(--space-2) 0 0}
/* The About timeline: phase tag, name, window, status chip on one row at every width. */
.spec-row.spec-row-timeline{grid-template-columns:6rem minmax(0,1fr) auto auto;gap:var(--space-4)}
.spec-row-timeline dt{color:var(--color-accent)}
.spec-row-timeline dd:nth-of-type(1){color:var(--color-text)}
.spec-row-timeline dd:nth-of-type(2){text-align:right}
/* Coarse pointers: every target reaches 44 px. Keys keep their drawn size and gain an invisible
   skirt, as the console's; calls to action grow to the touch control; icon links and the
   carousel dots grow too. */
@media (pointer:coarse){
  .btn::after{content:"";position:absolute;inset:calc((var(--control) - var(--control-touch)) / 2)}
  .hero .btn,.cta .btn,.live-band .btn{height:var(--control-touch)}
  .nav-social a,.nav-chat,.footer-social a{min-width:var(--control-touch);min-height:var(--control-touch)}
  /* Ten dots at 44 px would overrun a phone: each shares the row, between 24 and 44 px wide. */
  .carousel-dot{flex:1 1 0;width:auto;min-width:var(--control-sm);max-width:var(--control-touch);
    height:var(--control-touch)}
}
"""
