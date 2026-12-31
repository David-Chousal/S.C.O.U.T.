"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { DelayedSkeleton, Freshness, LoadFailure } from "@/components/feedback/load-state";
import { groupByDay, KIND_LABEL, kindOf, sentence, type ActivityKind, who, filterPeople } from "@/lib/activity";
import { api } from "@/lib/api/client";
import type { AuditEntry } from "@/lib/api/types";
import { changeLines } from "@/lib/audit-format";
import { useApi } from "@/lib/use-api";
import { Select } from "@/components/ui/select";
import { PagedTable, usePages } from "@/components/table/paged-table";

const KINDS = Object.keys(KIND_LABEL).filter((k) => k !== "signins") as ActivityKind[];
const clock = (at: number) => new Date(at).toISOString().slice(11, 16);

/** "Name: before → after" as the old value struck through and the new one beside it (DV4). */
function Change({ line }: { line: string }) {
  const cut = line.indexOf(": ");
  const [field, rest] = cut < 0 ? [line, ""] : [line.slice(0, cut), line.slice(cut + 2)];
  const [before, after] = rest.split(" → ");
  if (after === undefined) return <span className="sc-activity__change">{line}</span>;
  return (
    <span className="sc-activity__change">
      {field}: {before !== "nothing" && <><del>{before}</del> → </>}<ins>{after}</ins>
    </span>
  );
}

function setParam(key: string, value: string | null) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  window.history.replaceState(null, "", url);
}

/** What changed, by whom and when, grouped by day (audit 1, section 6.3). Filters live in the
 * address so a view can be linked; sign-ins are hidden unless asked for (DV2). */
export function ActivityFeed({ buoy }: { buoy?: { id: number; label: string } } = {}) {
  const params = useSearchParams();
  const { data, error, updatedAt, reload } = useApi<{ entries: AuditEntry[] }>(api.audit);
  const [kind, setKind] = useState<string>(() => params?.get("kind") ?? "");
  const [person, setPerson] = useState<string>(() => params?.get("person") ?? "");
  const [signIns, setSignIns] = useState(() => params?.get("signins") === "1");
  const [now] = useState(() => Date.now());
  const all = data?.entries ?? [];
  const about = (e: AuditEntry) => !buoy || (/^(buoy|problem)\./.test(e.action) && (e.target === String(buoy.id) || e.target === buoy.label))
    || (e.action.startsWith("firmware.") && e.target === `buoy ${buoy.id}`);
  const shown = all.filter((e) => about(e) && (signIns || kindOf(e.action) !== "signins")
    && (!kind || kindOf(e.action) === kind) && (!person || who(e) === person));
  const pages = usePages(shown, { resetKey: `${kind}-${person}-${signIns}` });

  if (!data) return error ? <LoadFailure error={error} onRetry={reload} /> : <DelayedSkeleton rows={8} label="Loading activity" />;
  const people = filterPeople(data.entries, signIns);
  const groups = groupByDay(pages.rows, now);

  return (
    <section className="sc-bay sc-bay--lead" aria-labelledby="activity-title">
      <div className="sc-bay__head">
        <h2 className="sc-visually-hidden" id="activity-title">Changes</h2>
        <span className="sc-help">Newest first · the last 200</span>
      </div>
      {error && <Freshness updatedAt={updatedAt} error={error} onRetry={reload} />}
      <div className="sc-activity__filters">
        {/* The console's own filter keys, as on the Dashboard and Readings, not the browser's selects. */}
        <Select aria-label="Kind" icon="filter" value={kind}
          options={[{ value: "", label: "Everything" }, ...KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))]}
          onChange={(next) => { setKind(next); setParam("kind", next || null); }} />
        <Select aria-label="Person" icon="team" value={person}
          options={[{ value: "", label: "Everyone" }, ...people.map((p) => ({ value: p, label: p }))]}
          onChange={(next) => { setPerson(next); setParam("person", next || null); }} />
        <label className="sc-check">
          <input type="checkbox" checked={signIns} onChange={(e) => { setSignIns(e.target.checked); setParam("signins", e.target.checked ? "1" : null); }} />
          Show sign-ins
        </label>
      </div>
      {shown.length === 0 ? <p className="sc-help">Nothing matches these filters.</p> : (
        <PagedTable pages={pages} noun="changes">
          {groups.map((group) => (
            <div key={group.day} className="sc-activity__day">
              <h3 className="sc-activity__heading">{group.heading}</h3>
              <ol className="sc-activity__list">
                {group.entries.map((entry) => (
                  <li key={entry.id} className="sc-activity__row">
                    <time className="sc-activity__time" dateTime={new Date(entry.at).toISOString()}>{clock(entry.at)}</time>
                    <span className="sc-activity__what">
                      {sentence(entry)}
                      {changeLines(entry).map((line) => <Change key={line} line={line} />)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </PagedTable>
      )}
    </section>
  );
}
