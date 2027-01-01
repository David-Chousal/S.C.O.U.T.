"use client";

import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { PagedRows } from "@/components/table/paged-table";
import { useState } from "react";
import { Banner } from "@/components/feedback/banner";
import { useToast } from "@/components/feedback/toaster";
import { ActionMenu, type ActionMenuItem } from "@/components/overlays/action-menu";
import { Dialog } from "@/components/overlays/dialog";
import { initials } from "@/components/shell/account-menu";
import { ConfirmKey } from "@/components/ui/confirm-key";
import { Key } from "@/components/ui/key";
import { Select, type SelectOption } from "@/components/ui/select";
import { api } from "@/lib/api/client";
import type { LinkIssued, Member, Role, Team } from "@/lib/api/types";
import { plural } from "@/lib/format";
import { ROLE_LABEL, can, lockReason, useSession } from "@/lib/session";
import { useWhen } from "@/lib/preferences-context";
import { useApi } from "@/lib/use-api";
import { DeliveryNote } from "./delivery-note";
import { InviteDialog } from "./invite-dialog";
import { TwoFactorOffDialog } from "./two-factor-off-dialog";
import { Ago } from "@/components/ui/ago";
import { PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";

const ROLE_OPTIONS: SelectOption<Role>[] = [
  { value: "guest", label: "Guest" }, { value: "member", label: "Member" }, { value: "admin", label: "Admin" },
];

/** The Team page: people, roles, reset links, offboarding, and open invites. Admins change it;
 * everyone else sees all of it, controls disabled. */
export function TeamBoard() {
  const when = useWhen();
  const { user } = useSession();
  const { show } = useToast();
  const { data, error, reload } = useApi<Team>(api.team);
  const [inviting, setInviting] = useState(false);
  const [resetLink, setResetLink] = useState<LinkIssued | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);
  const [ownRole, setOwnRole] = useState<Role | null>(null);
  const [lockedOut, setLockedOut] = useState<Member | null>(null);
  const canManage = can(user.role, "invites.write");
  const phone = useMediaQuery(PHONE_QUERY);

  async function run(action: () => Promise<unknown>, ok: string) {
    try {
      await action();
      show({ tone: "ok", title: ok });
      reload();
    } catch (failure) {
      show({ tone: "failed", title: "Not changed", detail: failure instanceof Error ? failure.message : undefined });
    }
  }

  async function makeResetLink(member: Member) {
    try {
      setResetLink(await api.resetLink(member.id));
    } catch (failure) {
      show({ tone: "failed", title: "No reset link", detail: failure instanceof Error ? failure.message : undefined });
    }
  }

  /** Lowering your own role asks first: only another admin can give it back. */
  function changeRole(member: Member, role: Role) {
    if (member.id === user.id && member.role === "admin" && role !== "admin") return setOwnRole(role);
    void run(() => api.setRole(member.id, role), `${member.email} is now ${ROLE_LABEL[role]}`);
  }

  function confirmOwnRole() {
    if (!ownRole) return;
    setOwnRole(null);
    void run(() => api.setRole(user.id, ownRole), `You are now ${ROLE_LABEL[ownRole]}`);
  }

  /** On a phone the role picker does not fit the row, so the menu offers the other roles first. */
  function roleItems(member: Member): ActionMenuItem[] {
    if (!phone || member.self_signup) return [];
    return ROLE_OPTIONS.filter((option) => option.value !== member.role).map((option) => ({
      label: `Make ${option.label.toLowerCase()}`, icon: "team",
      onSelect: () => changeRole(member, option.value),
    }));
  }

  /** A row's ⋯ menu: role changes on a phone, a reset link, turning off two-factor for someone locked out, and Remove. Removed people leave the
   * list (the audit log keeps them). */
  function actionsFor(member: Member): ActionMenuItem[] {
    const items: ActionMenuItem[] = roleItems(member);
    if (!member.self_signup) items.push({ label: "Reset link", icon: "lock", onSelect: () => makeResetLink(member) });
    if (member.has_two_factor && member.id !== user.id) items.push({ label: "Turn off two-factor", icon: "lock", danger: true, onSelect: () => setLockedOut(member) });
    if (member.id !== user.id) {
      items.push({ label: "Remove", icon: "trash", danger: true, onSelect: () => setRemoving(member) });
    }
    return items;
  }

  function confirmRemove() {
    if (!removing) return;
    const member = removing;
    setRemoving(null);
    void run(() => api.setDisabled(member.id, true), `Removed ${member.email}; their sessions ended`);
  }

  if (!data) return error ? <LoadFailure error={error} onRetry={reload} /> : <DelayedSkeleton rows={4} label="Loading the team" />;
  const admins = data.members.filter((m) => m.role === "admin" && !m.disabled).length;

  return (
    <>
      {resetLink && (
        <Banner tone="info" icon="lock" action={<Key onClick={() => setResetLink(null)}>Done</Key>}>
          <strong>Password reset link for {resetLink.email}</strong>: it works once, for 24 hours, and is not shown again.{" "}
          <DeliveryNote delivery={resetLink.delivery} email={resetLink.email} />
          <code className="sc-secret">{resetLink.link}</code>
        </Banner>
      )}
      <section className="sc-bay sc-bay--lead" aria-labelledby="members-title">
        <div className="sc-bay__head">
          <h2 className="sc-visually-hidden" id="members-title">People</h2>
          <span className="sc-help">{plural(data.members.length, "person", "people")} · {plural(admins, "admin")}</span>
          <span className="sc-row">
            <Key variant="primary" icon="plus" locked={lockReason(user.role, "invites.write")} onClick={() => setInviting(true)}>Invite</Key>
          </span>
        </div>
        <PagedRows rows={data.members} noun="people">
          {(rows) => (
            <table className="sc-table sc-team-table">
              <colgroup><col /><col /><col className="sc-team-table__active" /><col className="sc-team-table__role" /><col className="sc-team-table__actions" /></colgroup>
              <thead><tr><th scope="col">Person</th><th scope="col">Email</th><th scope="col">Last active</th><th scope="col">Role</th><th scope="col"><span className="sc-visually-hidden">Actions</span></th></tr></thead>
              <tbody>
                {rows.map((member) => {
                  const you = member.id === user.id;
                  return (
                    <tr key={member.id}>
                      <td>
                        <span className="sc-person">
                          <span className="sc-avatar" aria-hidden="true">{initials(member)}</span>
                          <span>{member.name || member.email} {you && <span className="sc-help">(you)</span>} {member.self_signup ? <span className="sc-badge sc-badge--muted">Self-signed-up</span> : null}
                            <span className="sc-team-table__role-note">{ROLE_LABEL[member.role]}</span></span>
                        </span>
                      </td>
                      <td className="sc-team-table__email">{member.email}</td>
                      <td>{member.last_active_at ? <Ago ms={member.last_active_at} /> : <span className="sc-help">Not yet</span>}</td>
                      <td>
                        {!canManage ? <span>{ROLE_LABEL[member.role]}</span> : <Select className="sc-team-table__select" aria-label={`Role for ${member.email}`} value={member.role} options={ROLE_OPTIONS}
                          disabled={Boolean(member.self_signup)}
                          title={member.self_signup ? "Signed in with just an email, so anyone could use it. Invite them to give them a role." : undefined}
                          onChange={(role) => changeRole(member, role)} />}
                      </td>
                      <td className="n sc-team-table__menu">
                        {canManage && <ActionMenu alwaysMenu label={`Actions for ${member.name || member.email}`} items={actionsFor(member)} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </PagedRows>
      </section>
      <section className="sc-bay" aria-labelledby="invites-title">
        <div className="sc-bay__head">
          <h2 className="sc-bay__title" id="invites-title">Open invites</h2>
          <span className="sc-tag">{plural(data.invites.length, "invite")} · links expire after 7 days</span>
        </div>
        {data.invites.length === 0 ? <p className="sc-help">No open invites.</p> : (
          <div className="sc-list">
            {data.invites.map((invite) => (
              <div key={invite.id} className="sc-list__row">
                <span className="sc-list__main"><strong>{invite.email}</strong><span>{ROLE_LABEL[invite.role]} · expires {when(invite.expires_at)}</span></span>
                <span className="sc-list__end">
                  <ConfirmKey variant="danger" label="Revoke" title={`Revoke the invite for ${invite.email}?`} confirmLabel="Revoke invite"
                    locked={lockReason(user.role, "invites.write")}
                    onConfirm={() => run(() => api.revokeInvite(invite.id), `Revoked the invite for ${invite.email}`)}>Its link stops working.</ConfirmKey>
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
      <InviteDialog open={inviting} onClose={() => setInviting(false)} onInvited={reload} />
      {lockedOut && <TwoFactorOffDialog member={lockedOut} onClose={() => setLockedOut(null)} onDone={() => { setLockedOut(null); reload(); }} />}
      <Dialog open={ownRole !== null} confirm title={`Change your own role to ${ROLE_OPTIONS.find((option) => option.value === ownRole)?.label ?? ""}?`} onClose={() => setOwnRole(null)}
        footer={<>
          <Key onClick={() => setOwnRole(null)}>Cancel</Key>
          <Key variant="danger" onClick={confirmOwnRole} data-autofocus>Change my role</Key>
        </>}>
        <p className="sc-help">You will no longer be an admin, and you can&apos;t undo this yourself: another admin has to make you one again.</p>
      </Dialog>
      <Dialog open={removing !== null} confirm title={`Remove ${removing?.name || removing?.email || ""}?`} onClose={() => setRemoving(null)}
        footer={<>
          <Key onClick={() => setRemoving(null)}>Cancel</Key>
          <Key variant="primary" onClick={confirmRemove} data-autofocus>Remove</Key>
        </>}>
        <p className="sc-help">
          They leave the People list, are signed out everywhere and can no longer sign in. What they changed stays in the audit
          log, which records the removal. To bring them back, invite their email again.
        </p>
      </Dialog>
    </>
  );
}
