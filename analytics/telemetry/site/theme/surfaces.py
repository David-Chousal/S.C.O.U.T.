"""Surfaces shared by every page type: cards and the data table.

The content and dashboard bundles both use these, so they ship on every page (see
``theme.styles``).
"""

CSS = """
/* ── Shared surfaces ── */
.card{height:100%;background:var(--surface);border-radius:var(--radius-md);
  padding:var(--space-6);box-shadow:var(--shadow-float);
  transition:border-color var(--dur-2) var(--ease-out);border:1px solid var(--line)}
.card.hoverable:hover{border-color:var(--line-strong)}
.card h3{margin-bottom:var(--space-2)}
.card p{color:var(--ink-muted);margin-bottom:0}
.card .kicker{text-transform:uppercase;
  color:var(--ink-muted);margin-bottom:var(--space-4);font:var(--type-label);letter-spacing:var(--track-caps)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(158px,1fr));
  gap:var(--space-4);margin:0 0 var(--space-8)}
"""
