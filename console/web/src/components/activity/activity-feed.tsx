"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { DelayedSkeleton, Freshness, LoadFailure } from "@/components/feedback/load-state";
import { groupByDay, KIND_LABEL, kindOf, sentence, type ActivityKind, who, filterPeople } from "@/lib/activity";
import { EmptyState } from "@/components/feedback/empty-state";
import { api } from "@/lib/api/client";
import type { AuditEntry } from "@/lib/api/types";
import { changeLines } from "@/lib/audit-format";
import { useApi } from "@/lib/use-api";
import { MultiFilter } from "@/components/ui/multi-filter";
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

/** One address entry per choice (?kind=buoys&kind=team), so a name with a comma is safe. */
function setParams(key: string, values: readonly string[]) {
  const url = new URL(window.location.href);
  url.searchParams.delete(key);
  values.forEach((value) => url.searchParams.append(key, value));
  window.history.replaceState(null, "", url);
}

/** What changed, by whom and when, grouped by day (audit 1, section 6.3). Filters live in the
 * address so a view can be linked; sign-ins are hidden unless asked for (DV2). */
export function ActivityFeed({ buoy }: { buoy?: { id: number; label: string } } = {}) {
  const params = useSearchParams();
  const { data, error, updatedAt, reload } = useApi<{ entries: AuditEntry[] }>(api.audit);
  const [kinds, setKinds] = useState<ActivityKind[]>(() => KINDS.filter((k) => params?.getAll("kind").includes(k)));
  const [people, setPeople] = useState<string[]>(() => [...new Set(params?.getAll("person").filter(Boolean))]);
  const [signIns, setSignIns] = useState(() => params?.get("signins") === "1");
  const [now] = useState(() => Date.now());
  const all = data?.entries ?? [];
  const about = (e: AuditEntry) => !buoy || (e.action.startsWith("buoy.") && (e.target === String(buoy.id) || e.target === buoy.label))
    || (e.action.startsWith("firmware.") && e.target === `buoy ${buoy.id}`);
  const shown = all.filter((e) => about(e) && (signIns || kindOf(e.action) !== "signins")
    && (kinds.length === 0 || kinds.includes(kindOf(e.action))) && (people.length === 0 || people.includes(who(e))));
  const pages = usePages(shown, { resetKey: JSON.stringify([kinds, people, signIns]) });

  if (!data) return error ? <LoadFailure error={error} onRetry={reload} /> : <DelayedSkeleton rows={8} label="Loading activity" />;
  // Someone chosen stays listed even when none of their entries are, so they can be taken off again.
  const names = [...new Set([...filterPeople(data.entries, signIns), ...people])].sort((a, b) => a.localeCompare(b));
  const groups = groupByDay(pages.rows, now);
  if (buoy && !all.some(about)) {
    return <EmptyState status="No changes" title="Nothing changed here lately">None of the console&rsquo;s last 200 changes were to this buoy.</EmptyState>;
  }

  return (
    <section className="sc-bay sc-bay--lead" aria-labelledby="activity-title">
      <h2 className="sc-visually-hidden" id="activity-title">Changes</h2>
      {error && <Freshness updatedAt={updatedAt} error={error} onRetry={reload} />}
      <div className="sc-controls sc-activity__filters">
        <MultiFilter label="Type" icon="filter" allLabel="Everything" picked={kinds}
          options={KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))}
          onChange={(next) => { setKinds(next); setParams("kind", next); }} />
        <MultiFilter label="People" icon="team" allLabel="Everyone" picked={people}
          options={names.map((name) => ({ value: name, label: name }))}
          onChange={(next) => { setPeople(next); setParams("person", next); }} />
        {!buoy && <label className="sc-check">
          <input type="checkbox" checked={signIns} onChange={(e) => { setSignIns(e.target.checked); setParam("signins", e.target.checked ? "1" : null); }} />
          Show sign-ins
        </label>}
        <span className="sc-help">Newest first · the last 200</span>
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
