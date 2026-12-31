import type { ReactNode } from "react";
import type { BlockKind } from "@/lib/report/document";

const rows = (ys: number[], width = 56) => ys.map((y) => <path key={y} d={`M4 ${y}h${width}`} />);

/** A small wireframe of each block, in the same hand as the Dashboard's bay drawings. */
export const BLOCK_GLYPHS: Record<BlockKind, ReactNode> = {
  title: <><rect x="4" y="6" width="40" height="9" rx="1" /><path d="M4 22h28" /></>,
  text: <>{rows([6, 13, 20])}<path d="M4 27h34" /></>,
  image: <><rect x="12" y="3" width="40" height="26" rx="1" /><circle cx="22" cy="11" r="3" /><path d="M12 26 L26 17 L34 23 L42 14 L52 22" /></>,
  keyFigures: <>{[4, 24, 44].map((x) => <g key={x}><rect x={x} y="7" width="16" height="10" rx="1" /><path d={`M${x} 24h11`} /></g>)}</>,
  timeSeries: <><path d="M4 4v24h56" /><path d="M9 22 L20 14 L30 18 L42 8 L50 12 L60 5" /></>,
  summaryTable: <><rect x="4" y="4" width="56" height="24" rx="1" /><path d="M4 12h56M4 20h56M24 4v24" /></>,
  readingsTable: <>{rows([4, 10, 16, 22, 28])}<path d="M22 4v24M42 4v24" /></>,
  heatStress: <><path d="M4 12h56" strokeDasharray="3 4" /><path d="M4 27 L18 23 L30 24 L44 9 L52 6 L60 10" /></>,
  buoyHealth: <><rect x="4" y="9" width="24" height="13" rx="1" /><path d="M31 13v5M9 13v5M14 13v5M42 24v-5M49 24v-10M56 24v-16" /></>,
  alerts: <>{[7, 16, 25].map((y) => <g key={y}><circle cx="7" cy={y} r="2.5" /><path d={`M16 ${y}h44`} /></g>)}</>,
  fieldLog: <><path d="M8 4v24" />{[8, 16, 24].map((y) => <g key={y}><circle cx="8" cy={y} r="2.5" /><path d={`M16 ${y}h${y === 16 ? 30 : 44}`} /></g>)}</>,
  pageBreak: <><path d="M10 3v7h44V3M10 29v-7h44v7" /><path d="M4 16h56" strokeDasharray="4 4" /></>,
  divider: <path d="M4 16h56" />,
};
