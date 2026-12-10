"""The site header, the transparent-over-hero state, and the doc sidebar."""

CSS = """/* ── Header / nav ─────────────────────────────────────────────────────────── */
.site-header{position:sticky;top:0;z-index:var(--z-header);
  background:color-mix(in srgb,var(--color-canvas) 67%,transparent);
  backdrop-filter:saturate(1.3) blur(16px);-webkit-backdrop-filter:saturate(1.3) blur(16px)}
/* Three-column header: brand left, nav menu centred, social icons right. */
.nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:var(--space-6);min-height:var(--topbar)}
.brand{display:inline-flex;align-items:center;gap:var(--space-3);color:var(--color-text);justify-self:start}
.brand:hover{opacity:1}
.brand .mark{width:26px;height:26px;flex:none}
.brand-txt{display:flex;flex-direction:column}
.brand-txt b{font:var(--type-wordmark);letter-spacing:var(--track-tight)}
.brand-txt span{text-transform:uppercase;color:var(--color-text-subtle);
  margin-top:var(--space-0-5);font:var(--type-label);letter-spacing:var(--track-caps)}
/* Centred by the header grid's `1fr auto 1fr` columns — no justify-self needed (and it would
   wrongly shrink-to-fit the absolutely-positioned mobile dropdown). */
.nav-links{display:flex;align-items:center;gap:var(--space-6);
  list-style:none;margin:0;padding:0}
.nav-links a{color:var(--color-text-subtle);padding:var(--space-2) 0;position:relative;font:var(--type-small-medium)}
.nav-links a:hover{color:var(--color-text);opacity:1}
.nav-links a[aria-current=page]{color:var(--color-text)}
.nav-links .nav-mark{position:absolute;left:0;right:0;bottom:-4px;height:1.5px;border-radius:var(--radius-full);
  background:var(--color-accent)}
/* The Console link leaves the site, so it carries an ↗ arrow. */
.nav-links a.nav-ext{display:inline-flex;align-items:center;gap:var(--space-2)}
.nav-ext svg{width:9px;height:9px}
.nav-social{display:flex;align-items:center;justify-self:end;gap:var(--space-4)}
/* GitHub and LinkedIn join the bar from 1024 px; between 640 and 1023 they would push it past
   the edge, and the footer carries both. The chat launcher stays at every width. */
.nav-social a{color:var(--color-text-subtle);display:none;transition:color var(--dur-2) var(--ease-out);min-width:var(--control-sm);min-height:var(--control-sm);align-items:center;justify-content:center}
.nav-social a:hover{color:var(--color-accent);opacity:1}
.nav-social svg{width:15px;height:15px}
/* Mobile nav toggle — hidden on desktop, where the links show inline. */
.nav-toggle,.nav-burger{display:none}
@media(max-width:639px){
  /* The console's compact gutter (ADR-0020 §6). */
  .wrap,.doc{padding-inline:var(--space-4)}
  .nav{display:flex;justify-content:space-between;gap:var(--space-3);min-height:var(--topbar)}
  /* Hamburger button (a <label> driving the hidden checkbox). */
  .nav-burger{display:inline-flex;position:relative;width:var(--control-touch);height:var(--control-touch);cursor:pointer;z-index:2}
  .nav-burger span{position:absolute;left:5px;right:5px;top:50%;height:2px;margin-top:calc(var(--space-0-5) * -1);
    background:var(--color-text);border-radius:var(--radius-full);transition:background var(--dur-2) var(--ease-out)}
  .nav-burger span::before,.nav-burger span::after{content:"";position:absolute;left:0;right:0;
    height:2px;background:var(--color-text);border-radius:var(--radius-full);
    transition:transform var(--dur-3) var(--ease-out),top var(--dur-3) var(--ease-out)}
  .nav-burger span::before{top:-7px}
  .nav-burger span::after{top:7px}
  .nav-toggle:checked ~ .nav-burger span{background:transparent}
  .nav-toggle:checked ~ .nav-burger span::before{top:0;transform:rotate(45deg)}
  .nav-toggle:checked ~ .nav-burger span::after{top:0;transform:rotate(-45deg)}
  /* Full-width panel with every link (opt items included), anchored to the sticky header.
     It fades and slides (no max-height animation, which bumped at the end against short
     content). Absolute, so it never pushes the page. */
  .nav-links{position:absolute;left:0;right:0;top:100%;z-index:1;flex-direction:column;
    align-items:stretch;gap:0;padding:var(--space-1) 0 var(--space-2);background:var(--color-canvas);
    border-bottom:1px solid var(--color-line);box-shadow:var(--shadow-pop);
    opacity:0;visibility:hidden;transform:translateY(-8px);
    transition:opacity var(--dur-3) var(--ease-out),transform var(--dur-3) var(--ease-out),visibility var(--dur-3)}
  .nav-toggle:checked ~ .nav-links{opacity:1;visibility:visible;transform:translateY(0)}
  .nav-links li{width:100%}
  .nav-links .opt{display:block}
  .nav-links a{display:block;text-align:center;padding:var(--space-4) var(--space-4);font:var(--type-small-medium)}
  .nav-links a[aria-current=page]{background:var(--color-canvas-sunken)}
  .nav-links .nav-mark{display:none}
  .nav-links a.nav-ext{display:flex;justify-content:center}
  .nav-social{display:none}
}

/* ── Doc layout: a sticky left section sidebar for the long content pages ─────── */
/* Below the two-column breakpoint the doc is a normal centred page. */
.doc{max-width:var(--content);margin-inline:auto;padding-inline:var(--space-6)}
/* The per-section .wrap is neutralised inside .doc so the grid (not a second centred column)
   controls width; the .doc container supplies the gutter. */
.doc-body .wrap{max-width:none;margin-inline:0;padding-inline:0}
.doc-body [id]{scroll-margin-top:calc(var(--topbar) + var(--space-8))}
.doc-nav{display:none}
@media(min-width:1024px){
  .nav-chat .nav-chat-label{display:inline}
  .nav-social a{display:inline-flex}
  /* The sidebar is a deliberate exception to the centred content margin: the whole doc is
     left-aligned so the menu lives in the far-left margin, with content flowing to its right. */
  .doc{max-width:1340px;margin-inline:0 auto;
    padding-inline:var(--space-6);
    display:grid;grid-template-columns:168px minmax(0,1fr);gap:var(--space-12);
    align-items:start}
  .doc-body{min-width:0}
  /* No overflow clip here: overflow-y:auto would force overflow-x to clip and shave the dots'
     left edge, since they sit at the container's far-left. The section lists are short. */
  .doc-nav{display:block;position:sticky;top:calc(var(--topbar) + var(--space-8));align-self:start}
}
.doc-nav-title{
  text-transform:uppercase;color:var(--color-text-subtle);margin:0 0 var(--space-4);font:var(--type-label);letter-spacing:var(--track-caps)}
.doc-nav-list{list-style:none;margin:0;padding:0;position:relative}
.doc-nav-list::before{content:"";position:absolute;left:3px;top:0.9rem;bottom:0.9rem;width:1px;
  background:var(--color-line)}
.doc-nav-link{display:flex;align-items:center;gap:var(--space-3);padding:var(--space-2) 0;
  color:var(--color-text-subtle);transition:color var(--dur-2) var(--ease-out);font:var(--type-small)}
.doc-nav-link:hover{color:var(--color-text-subtle);opacity:1}
.doc-nav-dot{flex:none;width:7px;height:7px;border-radius:var(--radius-full);background:var(--color-canvas);position:relative;z-index:1;
  transition:background var(--dur-2) var(--ease-out),box-shadow var(--dur-2) var(--ease-out);border:1px solid var(--color-line)}
.doc-nav-link.is-active{color:var(--color-text)}
.doc-nav-link.is-active .doc-nav-dot{background:var(--color-accent);border-color:var(--color-accent)}

"""
