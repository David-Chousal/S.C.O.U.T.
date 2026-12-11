"""The site header, the transparent-over-hero state, and the doc sidebar."""

CSS = """/* ── Header / nav ─────────────────────────────────────────────────────────── */
.site-header{position:sticky;top:0;z-index:var(--z-sticky);
  background:color-mix(in srgb,var(--bg) 67%,transparent);
  backdrop-filter:saturate(1.3) blur(16px);-webkit-backdrop-filter:saturate(1.3) blur(16px);
  transition:opacity var(--dur-3) var(--ease-out),transform var(--dur-3) var(--ease-out),
    background-color var(--dur-2) var(--ease-out)}
/* Scrolling down the page fades the header away; any scroll up brings it back (reveal.js sets
   `nav-away`; David, 2026-12-10). Focus inside it, from the keyboard, always shows it. */
html.nav-away .site-header:not(:focus-within){opacity:0;transform:translateY(-40%);pointer-events:none}
/* Three-column header: brand left, nav menu centred, social icons right. */
.nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:var(--space-6);min-height:var(--topbar)}
.brand{display:inline-flex;align-items:center;gap:var(--space-3);color:var(--ink);justify-self:start;
  transform:scale(.88);transform-origin:left center}  /* a touch smaller than the wordmark token (David) */
.brand .mark{width:26px;height:26px;flex:none}
.brand-txt{display:flex;flex-direction:column}
.brand-txt b{font:var(--type-wordmark);letter-spacing:var(--track-tight)}
.brand-txt span{text-transform:uppercase;color:var(--ink-muted);
  margin-top:var(--space-0-5);font:var(--type-label);letter-spacing:var(--track-caps)}
/* Centred by the header grid's `1fr auto 1fr` columns — no justify-self needed (and it would
   wrongly shrink-to-fit the absolutely-positioned mobile dropdown). */
.nav-links{display:flex;align-items:center;gap:var(--space-6);
  list-style:none;margin:0;padding:0}
.nav-links a{color:var(--ink-muted);padding:var(--space-2) 0;position:relative;font:var(--type-small-medium)}
.nav-links a:hover{color:var(--ink)}
.nav-links a[aria-current=page]{color:var(--ink)}
.nav-links .nav-mark{position:absolute;left:0;right:0;bottom:-4px;height:1.5px;border-radius:var(--radius-full);
  background:var(--accent)}
/* The Console link leaves the site, so it carries an ↗ arrow. */
.nav-links a.nav-ext{display:inline-flex;align-items:center;gap:var(--space-2)}
.nav-ext svg{width:9px;height:9px}
.nav-social{display:flex;align-items:center;justify-self:end;gap:var(--space-4)}
/* GitHub and LinkedIn join the bar from 1024 px; between 640 and 1023 they would push it past
   the edge, and the footer carries both. The chat launcher stays at every width. */
.nav-social a{color:var(--ink-muted);display:none;transition:color var(--dur-2) var(--ease-out);min-width:var(--control-sm);min-height:var(--control-sm);align-items:center;justify-content:center}
.nav-social a:hover{color:var(--accent)}
.nav-social svg{width:15px;height:15px}
/* Mobile nav toggle — hidden on desktop, where the links show inline. */
.nav-toggle,.nav-burger{display:none}
@media(max-width:639px){
  /* The console's compact gutter (ADR-0020 §6). */
  .wrap{padding-inline:var(--space-4)}
  .nav{display:flex;justify-content:space-between;gap:var(--space-3);min-height:var(--topbar)}
  /* Hamburger button (a <label> driving the hidden checkbox). */
  .nav-burger{display:inline-flex;position:relative;width:var(--control-touch);height:var(--control-touch);cursor:pointer;z-index:2;color:var(--ink)}
  .nav-burger span{position:absolute;left:10px;right:10px;top:50%;height:2px;margin-top:calc(var(--space-0-5) * -1);
    background:currentColor;border-radius:var(--radius-full);transition:background var(--dur-2) var(--ease-out)}
  .nav-burger span::before,.nav-burger span::after{content:"";position:absolute;left:0;right:0;
    height:2px;background:currentColor;border-radius:var(--radius-full);
    transition:transform var(--dur-3) var(--ease-out),top var(--dur-3) var(--ease-out)}
  .nav-burger span::before{top:-6px}
  .nav-burger span::after{top:6px}
  .nav-toggle:checked ~ .nav-burger span{background:transparent}
  .nav-toggle:checked ~ .nav-burger span::before{top:0;transform:rotate(45deg)}
  .nav-toggle:checked ~ .nav-burger span::after{top:0;transform:rotate(-45deg)}
  /* The menu is a full-screen sheet on the page's own ground (Apple, Linear, Cursor, SpaceX;
     David, 2026-12-10): large left-aligned links ruled apart, the
     page in accent, the page behind held still. The bar has no blur on a phone: a
     backdrop-filter makes the header the containing block of a fixed child, which would trap
     the sheet inside the bar (so a phone's bar has none, below). It opens as one piece, a short fade with the header's ground
     changing in step; the links used to arrive one by one, which read as clunky (David). */
  /* While open the bar is fixed to the screen, so the sheet hangs from a frame that never moves
     as the page under it does; reveal.js holds the page itself still (iOS ignores overflow on
     the root), and this overflow is the fallback without JavaScript. */
  .site-header:has(.nav-toggle:checked){position:fixed;top:0;left:0;right:0}
  /* No blur on a phone: a solid bar once off a hero (still clear over one). The blur was costly
     to repaint while scrolling, and while it eased out on a hero page it trapped the opening
     sheet inside the bar, so the menu showed in part and then jumped (David, 2026-12-10). */
  header.site-header{background:var(--bg);backdrop-filter:none;-webkit-backdrop-filter:none}
  html:has(.nav-toggle:checked){overflow:hidden}
  .nav-links{position:fixed;inset:var(--topbar) 0 0;z-index:1;flex-direction:column;align-items:stretch;gap:0;
    padding:var(--space-4) var(--space-4) var(--space-16);overflow-y:auto;overscroll-behavior:contain;background:var(--bg);
    opacity:0;visibility:hidden;transition:opacity var(--dur-2) var(--ease-out),visibility var(--dur-2)}
  .nav-toggle:checked ~ .nav-links{opacity:1;visibility:visible}
  .nav-links li+li{border-top:1px solid var(--line)}
  .nav-links .opt{display:block}
  .nav-links a{display:flex;align-items:center;gap:var(--space-3);padding:var(--space-4) 0;color:var(--ink);
    font:var(--type-brand-heading);letter-spacing:var(--track-tight)}
  .nav-links a[aria-current=page]{color:var(--accent)}
  .nav-links .nav-mark{display:none}
  .nav-links .nav-ext svg{width:var(--space-4);height:var(--space-4);color:var(--ink-muted)}
  /* Fred sits in the bar beside the burger, in the burger's ink: nothing floats over the page
     (David, 2026-12-10). GitHub and LinkedIn stay hidden here; the footer carries them. */
  .nav-social{margin-left:auto}
  .nav-burger{order:1}
  .nav .nav-chat{color:var(--ink)}
  .nav .nav-chat svg{width:var(--space-6);height:var(--space-6)}
}

@media(min-width:1024px){
  .nav-chat .nav-chat-label{display:inline}
  .nav-social a{display:inline-flex}
}

"""
