"use client";

import { useId, type PointerEvent, type ReactNode } from "react";
import { gapLabel, niceTicks, type Gap, type Tick } from "@/lib/chart/axes";
import { useElementWidth } from "@/lib/chart/use-element-width";

export type { Tick } from "@/lib/chart/axes";
export { padded, timeTicks } from "@/lib/chart/axes";

export interface Scale {
  x: (value: number) => number;
  y: (value: number) => number;
  width: number;
  height: number;
  /** The plot area inside the axes. */
  top: number;
  bottom: number;
  left: number;
  right: number;
}

interface PlotProps {
  height: number;
  xDomain: [number, number];
  /** The data's value range; the axis widens it to the nearest round ticks. */
  yDomain: [number, number];
  xTicks: Tick[];
  /** Shown once, above the value axis ("°C"). */
  unit?: string;
  /** Silence after the last reading, drawn as a labelled hatched band. */
  gap?: Gap | null;
  /** Room on the right for end-of-line labels. */
  padRight?: number;
  ariaLabel: string;
  /** Called with the x value under the pointer, or null when it leaves. */
  onHover?: (x: number | null) => void;
  children: (scale: Scale) => ReactNode;
  /** HTML drawn over the chart (a hover readout), positioned against the chart's box. */
  overlay?: (scale: Scale) => ReactNode;
}

const PAD = { top: 10, right: 16, bottom: 24, left: 52 };
const UNIT_ROOM = 16;

/** An SVG plot with recessive grid and axes on round-number ticks; the caller draws the marks. */
export function Plot({ height, xDomain, yDomain, xTicks, unit, gap, padRight = PAD.right, ariaLabel, onHover, children, overlay }: PlotProps) {
  const [box, width] = useElementWidth();
  const hatch = `${useId()}-hatch`;
  const yTicks = niceTicks(yDomain);
  const [y0, y1] = [yTicks[0].value, yTicks[yTicks.length - 1].value];
  const [x0, x1] = xDomain;
  const top = PAD.top + (unit ? UNIT_ROOM : 0);
  const [left, right, bottom] = [PAD.left, width - padRight, height - PAD.bottom];
  const x = (v: number) => left + ((v - x0) / (x1 - x0 || 1)) * (right - left);
  const y = (v: number) => top + (1 - (v - y0) / (y1 - y0 || 1)) * (bottom - top);
  const scale: Scale = { x, y, width, height, top, bottom, left, right };
  const gapStart = gap ? Math.max(left, Math.min(right, x(gap.from))) : right;

  function onMove(event: PointerEvent<SVGSVGElement>) {
    if (!onHover) return;
    const offset = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const value = x0 + ((offset - left) / (right - left)) * (x1 - x0);
    onHover(Math.max(x0, Math.min(x1, value)));
  }

  return (
    <div className="sc-plot" ref={box}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={ariaLabel} onPointerMove={onMove} onPointerLeave={() => onHover?.(null)}>
        {gap && right - gapStart > 1 && (
          <g className="sc-plot__gap">
            <defs>
              <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" />
              </pattern>
            </defs>
            <rect x={gapStart} y={top} width={right - gapStart} height={bottom - top} />
            <rect x={gapStart} y={top} width={right - gapStart} height={bottom - top} fill={`url(#${hatch})`} />
          </g>
        )}
        <g className="sc-trace__grid">{yTicks.map((t) => <line key={t.value} x1={left} x2={right} y1={y(t.value)} y2={y(t.value)} />)}</g>
        <g className="sc-trace__axis">
          {unit && <text x={left - 6} y={PAD.top + 4} textAnchor="end">{unit}</text>}
          {yTicks.map((t) => <text key={t.value} x={left - 6} y={y(t.value) + 4} textAnchor="end">{t.label}</text>)}
          {xTicks.filter((t) => t.value >= x0 && t.value <= x1).map((t) => <text key={t.value} x={x(t.value)} y={height - 6} textAnchor="middle">{t.label}</text>)}
          {gap && right - gapStart > 120 && <text x={gapStart + 6} y={top + 14}>{gapLabel(gap)}</text>}
        </g>
        {children(scale)}
      </svg>
      {overlay?.(scale)}
    </div>
  );
}
