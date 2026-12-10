"""Tokens on :root, the reset, view transitions, type, links and layout primitives."""

CSS = """
:root{
  /* One theme (ADR-0020 §4): the white ground regardless of the OS colour scheme. Every token
     is declared from console/web/design/tokens.json (shared.py). */
  color-scheme:light only;
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{
  margin:0;background:var(--bg);color:var(--ink);
  font-optical-sizing:auto;
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow-x:hidden;
  font-feature-settings:"ss01";font:var(--type-prose)}
/* Page-to-page transitions: the main content slides left-to-right with a fade while the header
   holds fixed, and the active-nav underline slides from the old item to the new one. Pure CSS,
   script-free, same-origin only. Naming the header pulls it out of the animated root snapshot so
   it stays put; naming the underline lets it morph between pages. The timing is kept short so
   rapid navigation stays responsive. Browsers without it navigate normally. */
@view-transition{navigation:auto}
.site-header{view-transition-name:site-header}
@media (prefers-reduced-motion:no-preference){
  .nav-links .nav-mark{view-transition-name:nav-underline}
  ::view-transition-group(site-header){animation-duration:0s}
  ::view-transition-group(nav-underline){animation-duration:var(--dur-arrive);
    animation-timing-function:var(--ease-out)}
  ::view-transition-old(root){animation:page-out var(--dur-3) var(--ease-in) both}
  ::view-transition-new(root){animation:page-in var(--dur-arrive) var(--ease-out) both}
  @keyframes page-out{to{opacity:0;transform:translateX(-4%)}}
  @keyframes page-in{from{opacity:0;transform:translateX(4%)}}
}
h1,h2,h3,h4{color:var(--ink);margin:0;font:var(--type-title)}
h1{font:var(--type-brand-title);letter-spacing:var(--track-brand-title)}
h2{font:var(--type-brand-heading);letter-spacing:var(--track-tight)}
h3{font:var(--type-title)}
p{margin:0 0 var(--space-4)}
/* Links in the page are the console's (.sc-link): the accent alone, underlined on hover. The nav,
   the footer and classed links (keys, cards) change colour only (David, 2026-12-10). */
a{color:var(--accent);text-decoration:none;transition:color var(--dur-2) var(--ease-out)}
main a:not([class]):hover{text-decoration:underline;text-underline-offset:var(--space-0-5)}
/* The site's one exception (David, 2026-12-10): a link inside running text keeps its underline,
   because its colour alone is only 2.29:1 against the text around it (WCAG 1.4.1 asks 3:1). A
   .textlink inside a sentence (Technology's README and ADR-0003 links) is running text too; the
   nav, the footer, buttons and a .textlink standing outside a paragraph keep their own rules. */
main :where(p,li,dd,td) a:is(:not([class]),.textlink){text-decoration:underline;text-decoration-thickness:var(--stroke-1);
  text-underline-offset:var(--space-0-5)}
main :where(p,li,dd,td) a:is(:not([class]),.textlink):hover{text-decoration-thickness:var(--stroke-2)}
strong{font-weight:600;color:var(--ink)}
em{font-style:italic}
code{background:var(--surface-sunken);
  padding:var(--space-0-5) var(--space-2);border-radius:var(--radius-sm);font:var(--type-mono)}
:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
img{max-width:100%;height:auto;display:block}
/* Reset the browser default figure margin (margin:1em 40px), scoped to page content only —
   never the header or footer, so their layout is untouched. */
main figure{margin:0}
::selection{background:var(--accent-soft);color:var(--ink)}
html{scrollbar-width:thin;scrollbar-color:var(--line) transparent}
/* Windows High Contrast drops backgrounds and shadows: focus, the current page and card edges
   need system colours there (the console's rule, audit 2 P2-17). */
@media (forced-colors:active){
  :focus-visible{outline-color:Highlight}
  [aria-current="page"]{outline:2px solid Highlight;outline-offset:-2px}
  .btn,.card,.member,.pill,.drawing{border-color:CanvasText}
}
.skip{position:absolute;left:-999px;top:0;z-index:var(--z-tooltip);padding:var(--space-2) var(--space-4);background:var(--ink);
  color:var(--bg);border-radius:0 0 var(--radius-sm) 0;font:var(--type-body-medium)}
.skip:focus{left:0}

.wrap{width:100%;max-width:var(--content);margin-inline:auto;padding-inline:var(--space-6)}
.narrow{max-width:940px}
.prose{max-width:var(--measure)}
.prose p,.prose li{color:var(--ink-muted)}
.prose strong{color:var(--ink)}

.micro-mono{
  text-transform:uppercase;color:var(--ink-muted);font:var(--type-label);letter-spacing:var(--track-caps)}
.subtle{color:var(--ink-muted);font:var(--type-small)}
/* The signature micro-label */
.eyebrow{
  text-transform:uppercase;color:var(--ink-muted);margin:0 0 var(--space-3);font:var(--type-label);letter-spacing:var(--track-caps)}
.lead{color:var(--ink-muted);font:var(--type-lead)}
.section{padding-block:var(--space-section)}
.section-sm{padding-block:var(--space-section)}
.divider{height:1px;background:var(--line)}
.center{text-align:center}
.center .lead{margin-inline:auto}

"""
