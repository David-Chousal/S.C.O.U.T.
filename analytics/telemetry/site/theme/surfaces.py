"""Surfaces shared by every page type: cards and the data table.

The content and dashboard bundles both use these, so they ship on every page (see
``theme.styles``).
"""

CSS = """
/* ── Shared surfaces ── */
.card{height:100%;background:var(--color-surface);border-radius:var(--radius-md);
  padding:var(--space-6);box-shadow:var(--shadow-float);
  transition:border-color var(--dur-quick) var(--ease-standard);border:1px solid var(--line)}
.card.hoverable:hover{border-color:var(--line-strong)}
.card h3{margin-bottom:var(--space-2)}
.card p{color:var(--color-text-muted);margin-bottom:0}
.card .kicker{text-transform:uppercase;
  color:var(--color-text-subtle);margin-bottom:var(--space-4);font:var(--type-label);letter-spacing:var(--track-caps)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(158px,1fr));
  gap:var(--space-4);margin:0 0 var(--space-8)}
/* Value plates and tables sit flat on a hairline; cards from a set float (ADR-0020 §7). */
.table-scroll{overflow-x:auto;border-radius:var(--radius-md);border:var(--border-hairline);
  background:var(--color-surface);-webkit-overflow-scrolling:touch}
table.data{border-collapse:collapse;width:100%;min-width:520px;font:var(--type-body)}
table.data caption{text-align:left;padding:var(--space-4) var(--space-4) 0;color:var(--color-text-subtle);font:var(--type-small)}
table.data th,table.data td{padding:var(--space-2) var(--space-4);text-align:left;border-bottom:1px solid var(--color-line)}
table.data thead th{color:var(--color-text-subtle);text-transform:uppercase;font:var(--type-label);letter-spacing:var(--track-caps)}
table.data tbody tr:last-child td{border-bottom:0}
table.data .num{text-align:right;font-variant-numeric:tabular-nums}
table.data .lvl{color:var(--color-text);font:var(--type-body-medium)}
"""
