"use client";

import { useState } from "react";
import { Banner } from "@/components/feedback/banner";
import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { Ago } from "@/components/ui/ago";
import { api } from "@/lib/api/client";
import type { StorageReport } from "@/lib/api/types";
import { backupTime, isOverdue } from "@/lib/developer/backup";
import { useApi } from "@/lib/use-api";

const n = (value: number) => value.toLocaleString("en-US");
const mb = (bytes: number) => `${(bytes / 1e6).toFixed(bytes < 1e7 ? 2 : 0)} MB`;
/** Past this share of a ceiling, its bar turns to caution. */
const NEAR = 0.8;

interface UsageBarProps { label: string; used: number; cap: number; show: (value: number) => string }

function UsageBar({ label, used, cap, show }: UsageBarProps) {
  const share = Math.min(1, used / cap);
  const words = `${show(used)} of ${show(cap)}`;
  return (
    <div className="sc-dev-usage">
      <span>{label}</span>
      <span className="sc-num">{words}{share >= NEAR && <strong> · {share >= 1 ? "at the limit" : "near the limit"}</strong>}</span>
      <svg className={share >= NEAR ? "sc-dev-meter sc-dev-meter--near" : "sc-dev-meter"} role="meter" aria-label={label}
        aria-valuemin={0} aria-valuemax={cap} aria-valuenow={Math.min(used, cap)} aria-valuetext={words}>
        <rect width="100%" height="100%" className="sc-dev-meter__track" />
        <rect width={`${share * 100}%`} height="100%" className="sc-dev-meter__fill" />
      </svg>
    </div>
  );
}

function Backup({ last, now }: { last: StorageReport["lastBackup"]; now: number }) {
  const at = last && backupTime(last.key);
  return (
    <section className="sc-bay" aria-labelledby="backup-title">
      <div className="sc-bay__head"><h2 className="sc-bay__title" id="backup-title">Nightly backup</h2></div>
      {at && isOverdue(at, now) && <Banner tone="caution"><strong>A backup was missed.</strong> The newest is over a day old. Check the Worker&rsquo;s logs in Cloudflare.</Banner>}
      <p className="sc-help">
        {last ? <>Newest: <span className="sc-num">{last.key}</span> ({mb(last.bytes)}){at && <>, written <Ago ms={at} /></>}.</> : "None yet."} It
        runs at 10:30 UTC and each is kept for 35 days.
      </p>
    </section>
  );
}

function FredToday({ use }: { use: NonNullable<StorageReport["assistant"]> }) {
  const figures = [
    { label: "Questions", value: use.questions }, { label: "People", value: use.people }, { label: "Model calls", value: use.model_calls },
    { label: "On the fallback", value: use.fallbacks }, { label: "Tokens", value: use.tokens_in + use.tokens_out },
  ];
  return (
    <section className="sc-bay" aria-labelledby="fred-title">
      <div className="sc-bay__head"><h2 className="sc-bay__title" id="fred-title">Fred today</h2></div>
      <dl className="sc-dev-figures">
        {figures.map(({ label, value }) => <div key={label}><dt className="sc-tag">{label}</dt><dd>{n(value)}</dd></div>)}
      </dl>
      <p className="sc-help">Check this before a demo: everyone shares Gemini&rsquo;s free tier. The count starts again at 00:00 UTC.</p>
    </section>
  );
}

/** Developer → System, admins only: file storage against the console's own ceilings, which sit well
 * under Cloudflare's free tier (worker/storage.js), the nightly backup, and Fred's use today. */
export function SystemTab() {
  const { data, error, reload } = useApi<StorageReport>(api.storage);
  const [now] = useState(() => Date.now());
  if (!data) return error ? <LoadFailure error={error} onRetry={reload} /> : <DelayedSkeleton rows={3} label="Loading system use" />;
  const { usage, budget } = data;
  return (
    <>
      <section className="sc-bay" aria-labelledby="storage-title">
        <div className="sc-bay__head"><h2 className="sc-bay__title" id="storage-title">File storage</h2></div>
        {!data.bound && <Banner tone="caution">No R2 bucket is bound, so backups are not being written.</Banner>}
        <div className="sc-dev-usages">
          <UsageBar label="Stored" used={usage.storedBytes} cap={budget.storedBytes} show={mb} />
          <UsageBar label="Writes this month" used={usage.writes} cap={budget.writesPerMonth} show={n} />
          <UsageBar label="Reads this month" used={usage.reads} cap={budget.readsPerMonth} show={n} />
        </div>
        <p className="sc-help">
          The console stops itself at these limits. They are at most a fifth of Cloudflare&rsquo;s free tier, so storage cannot run up a bill.
        </p>
      </section>
      <Backup last={data.lastBackup} now={now} />
      {data.assistant && <FredToday use={data.assistant} />}
    </>
  );
}
