"use client";

import { useEffect, useState } from "react";
import { Banner } from "./banner";

const LATE_MS = 90 * 1000;

function clock(t: number): string {
  return new Date(t).toISOString().slice(11, 19);
}

function age(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.round(minutes / 60)} h`;
}

/** The current time, ticking once a second (or fixed, for tests). */
function useNow(fixed?: number): number {
  const [now, setNow] = useState(() => fixed ?? Date.now());
  useEffect(() => {
    if (fixed !== undefined) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [fixed]);
  return fixed ?? now;
}

interface FreshnessProps {
  updatedAt: number | null;
  /** The last refresh's failure, if the data shown is older than it should be. */
  error: string;
  onRetry: () => void;
  now?: number;
}

/** How old a polled page's data is ("Updated 12 s ago"), or, when a refresh failed, a caution
 * banner that keeps the data and says when it is from (audit 2, P2-40 and P2-41). */
export function Freshness({ updatedAt, error, onRetry, now }: FreshnessProps) {
  const current = useNow(now);
  if (updatedAt === null) return null;
  if (error) {
    return (
      <Banner tone="caution" action={<button type="button" className="sc-link" onClick={onRetry}>Retry</button>}>
        Couldn&apos;t refresh · showing data from {clock(updatedAt)} UTC
      </Banner>
    );
  }
  const late = current - updatedAt > LATE_MS;
  return <span className={`sc-help sc-freshness${late ? " sc-freshness--late" : ""}`}>Updated {age(current - updatedAt)} ago</span>;
}

interface LoadFailureProps {
  error: string;
  onRetry: () => void;
}

/** A first load that failed: what went wrong and a way to try again. */
export function LoadFailure({ error, onRetry }: LoadFailureProps) {
  return (
    <Banner tone="failed" action={<button type="button" className="sc-link" onClick={onRetry}>Retry</button>}>
      {error}
    </Banner>
  );
}

interface DelayedSkeletonProps {
  rows: number;
  label: string;
}

/** Placeholder rows shaped like a table, shown only after 200 ms so fast loads do not flash. */
export function DelayedSkeleton({ rows, label }: DelayedSkeletonProps) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShown(true), 200);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="sc-skeleton" role="status" aria-busy="true" aria-label={label}>
      {shown && Array.from({ length: rows }, (_, i) => <span key={i} className="sc-skel sc-skeleton__row" />)}
    </div>
  );
}
