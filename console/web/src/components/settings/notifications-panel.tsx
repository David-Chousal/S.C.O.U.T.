"use client";

import { useState } from "react";
import { Banner } from "@/components/feedback/banner";
import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { useToast } from "@/components/feedback/toaster";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { AlertsView, EmailDelivery, Fleet } from "@/lib/api/types";
import { can, useSession } from "@/lib/session";
import { useApi } from "@/lib/use-api";
import { AlertHistory } from "./alert-history";
import { AlertList } from "./alert-list";
import { DeliverySettings } from "./delivery-settings";
import { SettingsRow, SettingsSection, SettingsSwitch } from "./settings-card";

const TEST_FAILED: Record<Exclude<EmailDelivery, "sent">, string> = {
  rate_limited: "A daily email cap is reached. Try again after 00:00 UTC.",
  not_configured: "Email is not set up on this console. Ask an admin.",
  failed: "The email service refused it. Try again in a few minutes.",
};

const message = (failure: unknown) => (failure instanceof Error ? failure.message : "The console did not answer.");

/** Settings → Notifications: email alerts. Delivery (a switch for the team's and one for your own,
 * today's count, a test email), the team's alerts, your alerts, and what fired lately. Alerts go only to your account email; guests see
 * what alerts do but cannot have them, and the Worker refuses them too (roles.js alerts.write). */
export function NotificationsPanel() {
  const { user } = useSession();
  const view = useApi<AlertsView>(api.alerts);
  const fleet = useApi<Fleet>(api.fleet);

  if (!view.data) return view.error ? <LoadFailure error={view.error} onRetry={view.reload} /> : <DelayedSkeleton rows={4} label="Loading your alerts" />;
  // Guests cannot have alerts: say what they do and who to ask, not a form they cannot use (P2-43).
  if (!can(user.role, "alerts.write")) {
    return (
      <SettingsSection title="Email alerts">
        <p className="sc-setcard__body">Email alerts are for team members. They email you when a buoy goes silent, a battery runs low, the
          housing gets damp, or heat stress reaches a level you pick. Ask an admin for a member account.</p>
      </SettingsSection>
    );
  }
  return (
    <>
      <DeliveryCard data={view.data} reload={view.reload} />
      <AlertList team canEdit={can(user.role, "alerts.team")} data={view.data} buoys={fleet.data?.buoys ?? []} reload={view.reload} />
      <AlertList team={false} canEdit data={view.data} buoys={fleet.data?.buoys ?? []} reload={view.reload} />
      <DeliverySettings delivery={view.data.delivery} reload={view.reload} />
      <AlertHistory history={view.data.history} />
    </>
  );
}

function DeliveryCard({ data, reload }: { data: AlertsView; reload: () => void }) {
  const { show } = useToast();
  const [busy, setBusy] = useState(false);
  const { cappedToday, person, sentToday, total } = data.caps;

  async function run(work: () => Promise<void>, failed: string) {
    setBusy(true);
    try {
      await work();
      reload();
    } catch (failure) {
      show({ tone: "failed", title: failed, detail: message(failure) });
    } finally {
      setBusy(false);
    }
  }

  const toggle = (enabled: boolean) => run(async () => { await api.setAlertsEnabled(enabled); }, "Alerts not changed");
  const toggleTeam = (enabled: boolean) => run(async () => { await api.setTeamAlerts(enabled); }, "Team alerts not changed");
  const test = () => run(async () => {
    const { delivery } = await api.testAlert();
    show(delivery === "sent"
      ? { tone: "ok", title: "Test email sent", detail: `Check ${data.email}.` }
      : { tone: "failed", title: "Test email not sent", detail: TEST_FAILED[delivery] });
  }, "Test email not sent");

  return (
    <SettingsSection title="Email alerts"
      about={<><span className="sc-setsection__fact">Sent to {data.email}</span>Up to {person} emails a day for you and {total} for the whole team, counted from 00:00 UTC.</>}>
      {cappedToday > 0 && (
        <Banner tone="caution">
          {cappedToday === 1 ? "1 alert" : `${cappedToday} alerts`} today hit a daily email cap and {cappedToday === 1 ? "was" : "were"} not emailed. See Recent alerts.
        </Banner>
      )}
      <SettingsSwitch title="Email me team alerts" help="Alerts an admin set for everyone. Turning this off stops them for you only."
        checked={data.team_enabled} disabled={busy} onChange={toggleTeam} />
      <SettingsSwitch title="Email me when one of my alerts fires" help="At most one email per batch of readings, listing every alert that fired."
        checked={data.enabled} disabled={busy} onChange={toggle} />
      <SettingsRow title="Test email" help={`Sends you a sample alert. You have used ${sentToday} of ${person} emails today.`}>
        <Key disabled={busy} onClick={test}>Send test email</Key>
      </SettingsRow>
      <SettingsRow title="Security emails" inline help="Sent when your password or a sign-in method changes. These can't be turned off.">
        <span className="sc-setrow__value">Always on</span>
      </SettingsRow>
    </SettingsSection>
  );
}
