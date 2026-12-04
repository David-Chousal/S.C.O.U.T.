"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { DelayedSkeleton, Freshness, LoadFailure } from "@/components/feedback/load-state";
import { groupByDay, KIND_LABEL, kindOf, sentence, type ActivityKind } from "@/lib/activity";
import { api } from "@/lib/api/client";
import type { AuditEntry } from "@/lib/api/types";
import { changeLines } from "@/lib/audit-format";
import { useApi } from "@/lib/use-api";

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

  if (!data) return error ? <LoadFailure error={error} onRetry={reload} /> : <DelayedSkeleton rows={8} label="Loading activity" />;
  const people = [...new Set(data.entries.map((e) => e.actor_label))].sort();
  const about = (e: AuditEntry) => !buoy || (e.action.startsWith("buoy.") && (e.target === String(buoy.id) || e.target === buoy.label));
  const shown = data.entries.filter((e) => about(e) && (signIns || kindOf(e.action) !== "signins")
    && (!kind || kindOf(e.action) === kind) && (!person || e.actor_label === person));
  const groups = groupByDay(shown, now);

  return (
    <section className="sc-bay" aria-labelledby="activity-title">
      <div className="sc-bay__head">
        <h2 className="sc-bay__title" id="activity-title">Changes</h2>
        <span className="sc-help">Newest first · the last 200</span>
      </div>
      {error && <Freshness updatedAt={updatedAt} error={error} onRetry={reload} />}
      <div className="sc-activity__filters">
        <label className="sc-activity__filter">
          <span className="sc-label">Kind</span>
          <select className="sc-input" value={kind} onChange={(e) => { setKind(e.target.value); setParam("kind", e.target.value || null); }}>
            <option value="">Everything</option>
            {KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
          </select>
        </label>
        <label className="sc-activity__filter">
          <span className="sc-label">Person</span>
          <select className="sc-input" value={person} onChange={(e) => { setPerson(e.target.value); setParam("person", e.target.value || null); }}>
            <option value="">Everyone</option>
            {people.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>
        <label className="sc-check">
          <input type="checkbox" checked={signIns} onChange={(e) => { setSignIns(e.target.checked); setParam("signins", e.target.checked ? "1" : null); }} />
          Show sign-ins
        </label>
      </div>
      {groups.length === 0 && <p className="sc-help">Nothing matches these filters.</p>}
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
    </section>
  );
}
