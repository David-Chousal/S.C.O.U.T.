"""Layout utilities on the space scale, emitted last so they win over component defaults.

They replace the static inline ``style=""`` attributes the page builders used to carry.
"""

CSS = """
/* ── Utilities ── */
.stack-3{margin-top:var(--space-3)}
.stack-4{margin-top:var(--space-4)}.stack-5{margin-top:var(--space-6)}
.stack-6{margin-top:var(--space-8)}.stack-7{margin-top:var(--space-12)}
.align-center{align-items:center}
.flush-x{padding-inline:0}
.refs{overflow-wrap:anywhere}
.how-details summary{list-style:none}
.how-details summary::-webkit-details-marker{display:none}
.how-details summary::after{content:" +"}.how-details[open] summary::after{content:" \\2212"}
.scatter figcaption{text-align:left}
.cta-title{max-width:20ch;margin-inline:auto}
/* Home's console row: the line and its button, side by side when they fit (was a 6-column grid). */
.live-band{display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--space-6) var(--space-8);padding-top:var(--space-8);border-top:1px solid var(--line)}
.live-note{margin:var(--space-2) 0 0}
/* Coarse pointers: every target reaches 44 px. Keys keep their drawn size and gain an invisible
   skirt, as the console's; calls to action grow to the touch control; icon links grow too. */
@media (pointer:coarse){
  .btn::after{content:"";position:absolute;inset:calc((var(--control) - var(--control-touch)) / 2)}
  .hero .btn,.cta .btn,.live-band .btn{height:var(--control-touch)}
  .nav-social a,.nav-chat,.footer-social a,.loop-key{min-width:var(--control-touch);
    min-height:var(--control-touch)}
  .how-details summary{min-height:var(--control-touch)}
}
"""
