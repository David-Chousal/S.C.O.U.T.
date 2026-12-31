import type { Block, BlockKind } from "@/lib/report/document";

// A template's first page as a small picture: one schematic mark per block (audit 1, RP5).
const W = 120;
const H = 156;
const PAD = 10;
const INNER = W - 2 * PAD;

/** How tall each kind is drawn, in thumbnail units. */
const HEIGHT: Record<BlockKind, number> = {
  title: 12, text: 14, keyFigures: 16, timeSeries: 30, summaryTable: 22, readingsTable: 28, heatStress: 24,
  buoyHealth: 22, alerts: 14, fieldLog: 22, image: 28, pageBreak: 0, divider: 4,
};

function Mark({ kind, y }: { kind: BlockKind; y: number }) {
  const h = HEIGHT[kind];
  const lines = (n: number, gap: number, widths: number[]) => Array.from({ length: n }, (_, i) =>
    <rect key={i} x={PAD} y={y + i * gap} width={INNER * widths[i % widths.length]} height={2} rx={1} />);
  switch (kind) {
    case "title": return <g data-kind={kind}><rect x={PAD} y={y} width={INNER * 0.7} height={5} rx={1} /><rect x={PAD} y={y + 8} width={INNER * 0.45} height={2} rx={1} /></g>;
    case "text": case "alerts": return <g data-kind={kind}>{lines(3, 4, [1, 0.92, 0.6])}</g>;
    case "keyFigures": return <g data-kind={kind}>{[0, 1, 2].map((i) => <rect key={i} x={PAD + i * (INNER / 3)} y={y} width={INNER / 3 - 3} height={h - 4} rx={1} className="sc-thumb__soft" />)}</g>;
    case "timeSeries": return <g data-kind={kind}><rect x={PAD} y={y} width={INNER} height={h - 4} rx={1} className="sc-thumb__soft" />
      <polyline points={`${PAD + 4},${y + 18} ${PAD + 24},${y + 10} ${PAD + 44},${y + 16} ${PAD + 64},${y + 6} ${PAD + 84},${y + 12} ${PAD + INNER - 4},${y + 8}`} className="sc-thumb__line" /></g>;
    case "image": return <g data-kind={kind}><rect x={PAD} y={y} width={INNER} height={h - 4} rx={1} className="sc-thumb__soft" /></g>;
    case "divider": return <g data-kind={kind}><rect x={PAD} y={y + 1} width={INNER} height={1} /></g>;
    default: return <g data-kind={kind}>{lines(Math.floor((h - 2) / 5), 5, [1])}</g>;
  }
}

/** The first page of a template, drawn small. Decorative: the card's name says what it is. */
export function TemplateThumb({ blocks }: { blocks: readonly Block[] }) {
  const placed: { kind: BlockKind; y: number }[] = [];
  let y = PAD;
  for (const block of blocks) {
    if (block.kind === "pageBreak" || y + HEIGHT[block.kind] > H - PAD) break;
    placed.push({ kind: block.kind, y });
    y += HEIGHT[block.kind] + 4;
  }
  return (
    <svg className="sc-thumb" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <rect className="sc-thumb__paper" x={0} y={0} width={W} height={H} />
      {placed.map((mark, i) => <Mark key={i} kind={mark.kind} y={mark.y} />)}
    </svg>
  );
}
