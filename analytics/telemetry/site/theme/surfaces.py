"""Surfaces shared by every page type: cards, stat tiles, the data table, alert text.

The content and dashboard bundles both use these, so they ship on every page (see
``theme.styles``).
"""

CSS = """
/* ── Shared surfaces ── */
.card{height:100%;background:var(--color-surface);border-radius:var(--radius-none);
  padding:clamp(1.5rem,1.1rem + 1.2vw,2.2rem);box-shadow:var(--legacy-shadow-1);
  transition:transform var(--dur-settle) var(--ease-settle),box-shadow var(--dur-settle) var(--ease-settle)}
.card.hoverable:hover{transform:translateY(-4px);box-shadow:var(--legacy-shadow-2)}
.card h3{margin-bottom:0.5rem}
.card p{color:var(--color-text-muted);margin-bottom:0}
.card .kicker{text-transform:uppercase;
  color:var(--color-text-subtle);margin-bottom:1.1rem;font:var(--type-label);letter-spacing:var(--track-caps)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(158px,1fr));
  gap:clamp(0.8rem,0.4rem + 0.8vw,1.2rem);margin:0 0 2.4rem}
/* Instrument plates sit flat on a hairline; marketing cards float on a shadow. */
.stat{background:var(--color-surface);border-radius:var(--radius-none);padding:1.1rem 1.25rem;
  border:var(--border-hairline);box-shadow:var(--shadow-0);container-type:inline-size}
.stat .stat-label{color:var(--color-text-subtle);
  text-transform:uppercase;font:var(--type-label);letter-spacing:var(--track-caps)}
.stat .stat-value{margin:0.4rem 0 0;font-variant-numeric:tabular-nums;font:var(--type-value)}
.stat .stat-sub{color:var(--color-text-subtle);margin:0.25rem 0 0;font:var(--type-small)}
.table-scroll{overflow-x:auto;border-radius:var(--radius-none);border:var(--border-hairline);
  box-shadow:var(--shadow-0);
  background:var(--color-surface);-webkit-overflow-scrolling:touch}
table.data{border-collapse:collapse;width:100%;min-width:520px;font:var(--type-body)}
table.data caption{text-align:left;padding:1rem 1.2rem 0;color:var(--color-text-subtle);font:var(--type-small)}
table.data th,table.data td{padding:0.8rem 1.2rem;text-align:left;border-bottom:1px solid var(--color-line)}
table.data thead th{color:var(--color-text-subtle);text-transform:uppercase;font:var(--type-label);letter-spacing:var(--track-caps)}
table.data tbody tr:last-child td{border-bottom:0}
table.data .num{text-align:right;font-variant-numeric:tabular-nums}
table.data .lvl{color:var(--color-text);font:var(--type-body-medium)}
"""
