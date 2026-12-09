"use client";

import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { PagedRows } from "@/components/table/paged-table";
import { Banner } from "@/components/feedback/banner";
import { api } from "@/lib/api/client";
import type { StorageReport } from "@/lib/api/types";
import { useApi } from "@/lib/use-api";

const FREE = { writes: 1_000_000, reads: 10_000_000, bytes: 10e9 };
const n = (value: number) => value.toLocaleString("en-US");
const mb = (bytes: number) => `${(bytes / 1e6).toFixed(bytes < 1e7 ? 2 : 0)} MB`;

/** Developer → Storage, admins only: R2 use this month against the console's own ceilings, which
 * sit well under Cloudflare's free tier (worker/storage.js), the newest nightly backup, and Fred's
 * use today. */
export function StoragePanel() {
  const { data, error, reload } = useApi<StorageReport>(api.storage);
  if (!data) return error ? <LoadFailure error={error} onRetry={reload} /> : <DelayedSkeleton rows={3} label="Loading file storage" />;
  const rows = [
    { label: "Writes this month", used: n(data.usage.writes), cap: n(data.budget.writesPerMonth), free: n(FREE.writes) },
    { label: "Reads this month", used: n(data.usage.reads), cap: n(data.budget.readsPerMonth), free: n(FREE.reads) },
    { label: "Stored", used: mb(data.usage.storedBytes), cap: mb(data.budget.storedBytes), free: mb(FREE.bytes) },
  ];
  return (
    <section className="sc-bay" aria-labelledby="storage-title">
      <div className="sc-bay__head"><h3 className="sc-bay__title" id="storage-title">File storage</h3><span className="sc-tag">Admins only · R2</span></div>
      {!data.bound && <Banner tone="caution">No R2 bucket is bound, so backups are not being written.</Banner>}
      <p className="sc-help">
        The console stops itself at these ceilings, well under Cloudflare&rsquo;s free tier, so R2 cannot run up a bill. Backups
        are deleted after 35 days and reports after 2.
      </p>
      <PagedRows rows={rows} noun="rows">
        {(page) => (
          <table className="sc-table">
            <thead><tr><th scope="col">Use</th><th scope="col" className="n">Used</th><th scope="col" className="n">Console stops at</th><th scope="col" className="n">Free tier</th></tr></thead>
            <tbody>
              {page.map((row) => (
                <tr key={row.label}><th scope="row">{row.label}</th><td className="n">{row.used}</td><td className="n">{row.cap}</td><td className="n">{row.free}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </PagedRows>
      <p className="sc-help">
        Newest backup: {data.lastBackup ? <span className="sc-num">{data.lastBackup.key} ({mb(data.lastBackup.bytes)})</span> : "none yet"}. It runs nightly at 10:30 UTC.
      </p>
      {data.assistant && (
        <p className="sc-help">
          Fred today: <span className="sc-num">{n(data.assistant.questions)}</span> questions from {n(data.assistant.people)} people,{" "}
          <span className="sc-num">{n(data.assistant.model_calls)}</span> model calls ({n(data.assistant.fallbacks)} on the fallback),{" "}
          <span className="sc-num">{n(data.assistant.tokens_in + data.assistant.tokens_out)}</span> tokens. Check this before a demo:
          Gemini&rsquo;s free tier is shared by everyone.
        </p>
      )}
    </section>
  );
}
