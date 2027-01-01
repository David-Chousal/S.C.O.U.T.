"use client";

import { PagedRows } from "@/components/table/paged-table";
import { ConfirmKey } from "@/components/ui/confirm-key";
import type { Team } from "@/lib/api/types";
import { plural } from "@/lib/format";
import { useWhen } from "@/lib/preferences-context";
import { ROLE_LABEL } from "@/lib/session";

type Invite = Team["invites"][number];

interface OpenInvitesProps {
  invites: Invite[];
  locked?: string;
  onRevoke: (invite: Invite) => Promise<void>;
}

/** The invites nobody has used yet, in the same table as People. */
export function OpenInvites({ invites, locked, onRevoke }: OpenInvitesProps) {
  const when = useWhen();
  return (
    <section className="sc-bay" aria-labelledby="invites-title">
      <div className="sc-bay__head">
        <h2 className="sc-bay__title" id="invites-title">Open invites</h2>
        <span className="sc-help">{plural(invites.length, "invite")} · links expire after 7 days</span>
      </div>
      {invites.length === 0 ? <p className="sc-help">No open invites.</p> : (
        <PagedRows rows={invites} noun="invites">
          {(rows) => (
            <table className="sc-table sc-team-table">
              <colgroup><col /><col className="sc-team-table__role" /><col className="sc-team-table__expires" /><col className="sc-team-table__revoke" /></colgroup>
              <thead><tr><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Expires</th><th scope="col"><span className="sc-visually-hidden">Actions</span></th></tr></thead>
              <tbody>
                {rows.map((invite) => (
                  <tr key={invite.id}>
                    <td>{invite.email}<span className="sc-team-table__role-note">{ROLE_LABEL[invite.role]} · expires {when(invite.expires_at)}</span></td>
                    <td>{ROLE_LABEL[invite.role]}</td>
                    <td>{when(invite.expires_at)}</td>
                    <td className="n sc-team-table__menu">
                      <ConfirmKey label="Revoke" title={`Revoke the invite for ${invite.email}?`} confirmLabel="Revoke invite" locked={locked}
                        onConfirm={() => onRevoke(invite)}>Its link stops working.</ConfirmKey>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </PagedRows>
      )}
    </section>
  );
}
