"use client";

import Link from "next/link";
import { createContext, useContext } from "react";
import type { FieldLogEntry } from "@/lib/api/types";
import { marksFor, type LogMark } from "@/lib/field-log";
import { hoverTime } from "@/lib/format";

/** The whole team's field log for the charts on a page; empty where nothing provides it. */
export const FieldLogContext = createContext<readonly FieldLogEntry[]>([]);

/** The entries to mark on a chart of these buoys over this time. */
export function useLogMarks(buoys: readonly { buoy_id: number; label: string }[], from: number, to: number): LogMark[] {
  return marksFor(useContext(FieldLogContext), { buoys, from, to });
}

interface LogMarksProps { marks: readonly LogMark[]; x: (t: number) => number; top: number; bottom: number }

/** A flag and a thin line at each moment someone worked on a buoy. */
export function LogMarks({ marks, x, top, bottom }: LogMarksProps) {
  return (
    <g className="sc-log-mark">
      {marks.map((mark) => {
        const at = x(mark.at);
        return (
          <g key={mark.id} data-testid="log-mark">
            <line x1={at} x2={at} y1={top} y2={bottom} />
            <path d={`M${at - 5},${top - 2}h10l-5,7z`} />
          </g>
        );
      })}
    </g>
  );
}

const SHOWN = 3;

/** What the marks are, in words under the chart: the newest few, each a link to its buoy's log. */
export function LogKey({ marks }: { marks: readonly LogMark[] }) {
  if (marks.length === 0) return null;
  const newest = [...marks].reverse().slice(0, SHOWN);
  return (
    <p className="sc-log-key">
      <span>Field log</span>
      {newest.map((mark) => <Link key={mark.id} className="sc-link" href={`/fleet/?buoy=${mark.buoyId}&tab=log`}>{mark.text}, {hoverTime(mark.at)}</Link>)}
      {marks.length > SHOWN && <span>and {marks.length - SHOWN} earlier</span>}
    </p>
  );
}
