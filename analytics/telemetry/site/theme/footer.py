"""The footer, inner page headers, figures."""

CSS = """/* ── Footer ───────────────────────────────────────────────────────────────── */
.site-footer{position:relative;isolation:isolate;overflow:hidden;
  border-top:1px solid var(--line);margin-top:var(--space-section);
  padding-top:var(--space-12);padding-bottom:var(--space-8);background:var(--surface-sunken)}
.footer-grid{position:relative;z-index:1;display:grid;grid-template-columns:2fr 1fr 1fr;gap:var(--space-10)}
@media(max-width:639px){.footer-grid{grid-template-columns:1fr 1fr}}
.footer-brand{grid-column:1/-1;max-width:38ch}
@media(min-width:640px){.footer-brand{grid-column:auto}}
.footer-brand .brand{margin-bottom:var(--space-4)}
.footer-brand p{color:var(--color-text-muted);margin:0;font:var(--type-body)}
.footer-col h4{text-transform:uppercase;
  color:var(--color-text-subtle);margin:0 0 var(--space-4);font:var(--type-label);letter-spacing:var(--track-caps)}
.footer-col ul{list-style:none;margin:0;padding:0;display:grid;gap:var(--space-2)}
.footer-col a{color:var(--color-text-subtle);font:var(--type-small)}
.footer-col a:hover{color:var(--color-text);opacity:1}
.footer-base{display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--space-2);
  margin-top:var(--space-12);padding-top:var(--space-6);border-top:1px solid var(--color-line);
  color:var(--color-text-subtle);font:var(--type-small)}
.footer-base a{display:inline-flex;align-items:center;min-height:var(--control-sm)}
@media(max-width:639px){.footer-base{flex-direction:column;align-items:flex-start;gap:var(--space-1)}}

/* ── Page header (inner pages) ────────────────────────────────────────────── */
/* Inner-page headers get their own arrival: a deep, tinted wash behind oversized display type,
   so Technology/Science/About/Analytics/Fleet all open on a moment rather than straight into
   body copy. Purely CSS, so the pages whose markup lives outside `pages/` (Analytics, Fleet)
   inherit it without changing. */
/* Deliberately NOT `isolation:isolate`: the wash below is a `z-index:-1` child, and it has to
   fall behind the doc sidebar too, which lives outside this element. Isolating would trap it in
   `.page-head`'s own stacking context and paint it over the sidebar. */
.page-head{position:relative;
  padding-block:var(--space-section) var(--space-8)}
/* A hairline closing the header off from the body copy below it. */
.page-head::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;
  pointer-events:none;
  background:linear-gradient(90deg,transparent,var(--color-line) 20%,var(--color-line) 80%,transparent)}
.page-head h1{max-width:16ch;font:var(--type-brand-title);letter-spacing:var(--track-brand-title)}
.page-head .lead{max-width:56ch;margin-top:var(--space-5)}
.page-head .dash-meta{margin-top:var(--space-6)}
/* Above-the-fold content animates on load, never on scroll: an IntersectionObserver would
   leave the first paint blank for a frame. */
@media (prefers-reduced-motion:no-preference){
  /* Same arrival as the hero: it must finish inside the 400 ms page transition, or the
     transition's frozen snapshot hands over to a page that is still moving. */
  html.js-reveal .page-head .wrap>*{animation:hero-rise var(--dur-arrive) var(--ease-out) both}
  html.js-reveal .page-head .wrap>*:nth-child(1){animation-delay:0s}
  html.js-reveal .page-head .wrap>*:nth-child(2){animation-delay:var(--dur-1)}
  html.js-reveal .page-head .wrap>*:nth-child(3){animation-delay:calc(var(--dur-1) * 2)}
  html.js-reveal .page-head .wrap>*:nth-child(n+4){animation-delay:calc(var(--dur-1) * 3)}
}

/* ── Figures / diagrams ───────────────────────────────────────────────────── */
.flow{width:100%;height:auto;display:block;overflow:visible}
.figure-card{background:var(--color-surface);border-radius:var(--radius-md);
  padding:var(--space-6);border:1px solid var(--line)}
.figure-card figcaption{color:var(--color-text-muted);margin-top:var(--space-5);
  text-align:center;max-width:52ch;margin-inline:auto;font:var(--type-small)}

"""
