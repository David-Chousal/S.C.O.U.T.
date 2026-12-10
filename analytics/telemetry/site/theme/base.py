"""Tokens on :root, the reset, view transitions, type, links and layout primitives."""

CSS = """
:root{
  color-scheme:light only;
  /* The site is deliberately light-only: one white ground regardless of the OS colour scheme.
     Colours, space, z-index and motion live in theme/tokens.py; this block holds the font stacks,
     layout measures and the two legacy shadows. */
  --legacy-shadow-1:0 12px 32px -22px rgba(42,37,32,0.18);
  --legacy-shadow-2:0 22px 52px -30px rgba(42,37,32,0.26);
  --font-sans:'DM Sans',ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',sans-serif;
  --font-mono:'JetBrains Mono',ui-monospace,'SF Mono',Menlo,Consolas,monospace;
  --radius-pill:var(--radius-full);
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{
  margin:0;background:var(--color-canvas);color:var(--color-text);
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
h1,h2,h3,h4{color:var(--color-text);margin:0;font:var(--type-title)}
h1{font:var(--type-brand-title);letter-spacing:var(--track-brand-title)}
h2{font:var(--type-brand-heading);letter-spacing:var(--track-tight)}
h3{font:var(--type-title)}
p{margin:0 0 var(--space-4)}
a{color:var(--color-accent);text-decoration:none;transition:color var(--dur-2) var(--ease-out),
  opacity var(--dur-2) var(--ease-out)}
a:hover{opacity:0.7}
/* Links inside running text carry an underline: their colour alone is only 2.3:1 against the
   body text around them (WCAG 1.4.1). Classed links — buttons, nav, cards — are recognisable
   by form and position. */
main :where(p,li,dd,td) a:not([class]){text-decoration:underline;text-decoration-thickness:1px;
  text-underline-offset:0.2em}
main :where(p,li,dd,td) a:not([class]):hover{opacity:1;text-decoration-thickness:2px}
strong{font-weight:600;color:var(--color-text)}
em{font-style:italic}
code{background:var(--color-canvas-sunken);
  padding:var(--space-0-5) var(--space-2);border-radius:var(--radius-sm);font:var(--type-mono)}
:focus-visible{outline:2px solid var(--color-focus);outline-offset:2px}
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
.skip{position:absolute;left:-999px;top:0;z-index:var(--z-skip);padding:var(--space-2) var(--space-4);background:var(--color-text);
  color:var(--color-canvas);border-radius:0 0 var(--radius-sm) 0;font-weight:500}
.skip:focus{left:0}

.wrap{width:100%;max-width:var(--content);margin-inline:auto;padding-inline:var(--space-6)}
.narrow{max-width:940px}
.prose{max-width:var(--measure)}
.prose p,.prose li{color:var(--color-text-muted)}
.prose strong{color:var(--color-text)}

.micro-mono{
  text-transform:uppercase;color:var(--color-text-subtle);font:var(--type-label);letter-spacing:var(--track-caps)}
.subtle{color:var(--color-text-subtle);font:var(--type-small)}
/* The signature micro-label */
.eyebrow{
  text-transform:uppercase;color:var(--color-text-subtle);margin:0 0 var(--space-3);font:var(--type-label);letter-spacing:var(--track-caps)}
.lead{color:var(--color-text-muted);font:var(--type-lead)}
.section{padding-block:var(--space-section)}
.section-sm{padding-block:var(--space-section)}
.divider{height:1px;background:var(--color-line)}
.center{text-align:center}
.center .lead{margin-inline:auto}

"""
