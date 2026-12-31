"use client";

import { useState } from "react";
import { Key } from "@/components/ui/key";
import type { AlertHistoryItem } from "@/lib/api/types";
import { useStamp } from "@/lib/preferences-context";
import { SettingsSection } from "./settings-card";

const SHOWN = 10;

/** Whether it was emailed, and if not why, in words: the stored reason is a cap or the provider's error code. */
function outcome(item: AlertHistoryItem): string {
  if (item.status === "rate_limited") return `Not emailed: ${item.reason ?? "a daily cap was reached"}`;
  if (item.status === "failed") return "Not emailed: the email service refused it";
  if (item.status === "held") return `Held: ${item.reason ?? "emails were waiting"}`;
  if (item.status === "not_configured") return "Not emailed: email is not set up on this console";
  return "Emailed";
}

/** What fired lately, newest first, emailed or not. */
export function AlertHistory({ history }: { history: AlertHistoryItem[] }) {
  const stamp = useStamp();
  const [all, setAll] = useState(false);
  const shown = all ? history : history.slice(0, SHOWN);
  return (
    <SettingsSection title="Recent alerts" about="What fired lately, newest first.">
      {history.length === 0
        ? <p className="sc-setcard__body">Nothing has fired yet.</p>
        : (
          <ul className="sc-alerts" aria-label="Recent alerts">
            {shown.map((item) => (
              <li key={item.id} className="sc-setrow">
                <div className="sc-setrow__text">
                  <span className="sc-setrow__title">{item.kind === "test" ? `Test · ${item.summary}` : item.summary}</span>
                  <span className="sc-help">{outcome(item)}</span>
                </div>
                <span className="sc-help sc-setrow__when">{stamp(item.at)}</span>
              </li>
            ))}
          </ul>
        )}
      {history.length > shown.length && <span className="sc-setcard__more"><Key size="sm" onClick={() => setAll(true)}>Show all {history.length}</Key></span>}
    </SettingsSection>
  );
}
