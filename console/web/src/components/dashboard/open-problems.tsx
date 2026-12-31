"use client";

import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/feedback/toaster";
import { Icon } from "@/components/ui/icon";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { Problem } from "@/lib/api/types";
import { ISSUES } from "@/lib/dashboard/metrics";
import { agoWords } from "@/lib/format";
import { useWhen } from "@/lib/preferences-context";
import { lockReason, useSession } from "@/lib/session";
import { useApi } from "@/lib/use-api";
import { usePoll } from "@/lib/use-poll";

const POLL_MS = 60 * 1000;

function titleOf(problem: Problem): string {
  if (problem.kind === "silent") return "Buoy silent";
  if (problem.kind === "station") return "Shore station offline";
  return ISSUES[problem.flag ?? ""]?.label ?? problem.flag ?? "Problem";
}

const hrefOf = (problem: Problem) => (problem.buoy_id === null ? "/stations/" : `/fleet/?buoy=${problem.buoy_id}`);

interface ProblemRowProps { problem: Problem; busy: boolean; locked?: string; onClaim: () => void; onRelease: () => void }

function ProblemRow({ problem, busy, locked, onClaim, onRelease }: ProblemRowProps) {
  const when = useWhen();
  const { claim } = problem;
  const title = titleOf(problem);
  return (
    <li className="sc-problem">
      <Icon name="failed" />
      <div className="sc-problem__text">
        <strong>{title}</strong>
        <span><Link className="sc-link" href={hrefOf(problem)}>{problem.name}</Link> · <time title={when(problem.since)}>{problem.kind === "flag" ? "first seen" : "last heard"} {agoWords(problem.since)}</time></span>
      </div>
      <div className="sc-problem__claim">
        {claim && <span className="sc-help">{claim.mine ? "You are on it" : `${claim.name} is on it`}</span>}
        {claim?.mine
          ? <Key disabled={busy} locked={locked} onClick={onRelease} aria-label={`Let go of ${title}, ${problem.name}`}>Let go</Key>
          : <Key disabled={busy} locked={locked} onClick={onClaim} aria-label={`${claim ? "Take over" : "I'm on it"}: ${title}, ${problem.name}`}>{claim ? "Take over" : "I'm on it"}</Key>}
      </div>
    </li>
  );
}

/** What needs a person right now, the same list for the whole team, above the Dashboard's bays.
 * Each clears by itself once it is fixed, and with nothing wrong there is no list at all. */
export function OpenProblems() {
  const { user } = useSession();
  const { show } = useToast();
  const { data, reload } = useApi(api.problems);
  const [busy, setBusy] = useState(false);
  usePoll(reload, POLL_MS);

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    try {
      await work();
    } catch (failure) {
      show({ tone: "failed", title: "Not changed", detail: failure instanceof Error ? failure.message : "The console did not answer." });
    } finally {
      setBusy(false);
      reload();
    }
  }

  // The Dashboard works without the list, so a failed read shows nothing and the next poll retries.
  if (!data || data.problems.length === 0) return null;
  return (
    <section className="sc-problems" aria-labelledby="open-problems">
      <header><h2 id="open-problems">Open problems</h2><span className="sc-help">Everyone sees this list. Each one clears by itself when it is fixed.</span></header>
      <ul>
        {data.problems.map((problem) => (
          <ProblemRow key={problem.key} problem={problem} busy={busy} locked={lockReason(user.role, "problems.write")}
            onClaim={() => void run(() => api.claimProblem(problem.key))} onRelease={() => void run(() => api.releaseProblem(problem.key))} />
        ))}
      </ul>
    </section>
  );
}
