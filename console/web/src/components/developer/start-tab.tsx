"use client";

import { useState } from "react";
import { Banner } from "@/components/feedback/banner";
import { EmptyState } from "@/components/feedback/empty-state";
import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { CopyCommand } from "@/components/help/copy-command";
import { Key } from "@/components/ui/key";
import { RangeSelect } from "@/components/ui/range-select";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api/client";
import type { Fleet, RestReply } from "@/lib/api/types";
import { DEFAULT_RANGE, requestBounds, type RangeId } from "@/lib/dashboard/range";
import { LANGUAGES, readingsPath, snippet, SNIPPET_NOTE, type Language } from "@/lib/developer/snippets";
import { useApi } from "@/lib/use-api";
import { Reply } from "./reply";

const RUN_LIMIT = 3;

/** Developer → Start: pick a buoy, a time range and a language, and copy a script that reads it.
 * Run sends the same request with this person's session and shows the real reply. */
export function StartTab({ onTokens }: { onTokens: () => void }) {
  const fleet = useApi<Fleet>(api.fleet);
  const [picked, setPicked] = useState<number | null>(null);
  const [range, setRange] = useState<RangeId>(DEFAULT_RANGE);
  const [language, setLanguage] = useState<Language>("curl");
  const [now] = useState(() => Date.now());
  const [reply, setReply] = useState<RestReply | null>(null);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);

  if (!fleet.data) return fleet.error ? <LoadFailure error={fleet.error} onRetry={fleet.reload} /> : <DelayedSkeleton rows={4} label="Loading buoys" />;
  const { buoys } = fleet.data;
  if (buoys.length === 0) {
    return <EmptyState status="No buoys" title="No buoys yet">A buoy appears when its shore station first pushes a reading. Then this page writes a script for it.</EmptyState>;
  }
  const buoyId = picked ?? buoys[0].buoy_id;
  const [from, to] = requestBounds(range, now);

  /** A reply belongs to the request that made it, so changing the request clears it. */
  function change(apply: () => void) {
    apply();
    setReply(null);
    setError("");
  }

  async function run() {
    setRunning(true);
    try {
      setReply(await api.tryRest(readingsPath(buoyId, from, to, RUN_LIMIT)));
      setError("");
    } catch (failure) {
      setReply(null);
      setError(failure instanceof Error ? failure.message : "The console did not answer.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <>
      <section className="sc-bay" aria-labelledby="start-title">
        <div className="sc-bay__head"><h2 className="sc-bay__title" id="start-title">Get a buoy&rsquo;s readings</h2></div>
        <div className="sc-dev-controls">
          <Select aria-label="Buoy" icon="buoy" value={buoyId} onChange={(id) => change(() => setPicked(id))}
            options={buoys.map((buoy) => ({ value: buoy.buoy_id, label: buoy.label }))} />
          <RangeSelect value={range} onChange={(next) => change(() => setRange(next))} />
          <Segmented label="Language" options={LANGUAGES} value={language} onChange={setLanguage} />
        </div>
        <div className="sc-dev-stack">
          <CopyCommand what="the script" command={snippet(language, { origin: window.location.origin, buoyId, from, to })} />
          <p className="sc-help">{SNIPPET_NOTE[language]}</p>
        </div>
        <p className="sc-help">
          The script reads your token from <code>SCOUT_TOKEN</code>. No token yet? <button type="button" className="sc-link" onClick={onTokens}>Make one in Tokens</button>.
        </p>
      </section>
      <section className="sc-bay" aria-labelledby="try-title">
        <div className="sc-bay__head">
          <h2 className="sc-bay__title" id="try-title">Try it here</h2>
          <Key onClick={() => void run()} disabled={running}>{running ? "Running…" : "Run"}</Key>
        </div>
        <p className="sc-help">Asks for the newest {RUN_LIMIT} readings in this range, as you. It needs no token.</p>
        {error && <Banner tone="failed"><strong>No reply.</strong> {error}</Banner>}
        {reply && <Reply reply={reply} />}
      </section>
    </>
  );
}
