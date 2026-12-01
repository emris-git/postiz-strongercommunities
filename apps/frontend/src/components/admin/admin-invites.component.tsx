'use client';

// One-time sign-up links for the admin area (/admin/invites page). Each link
// lets one person register their own organization while
// DISABLE_REGISTRATION=true. Talks to GET/POST/DELETE /admin/invites
// (apps/backend/src/api/routes/admin.controller.ts); the register page
// (app/(app)/auth/page.tsx and components/auth/register.tsx) reads ?invite=.
import React, { FC, useCallback, useState } from 'react';
import useSWR from 'swr';
import copy from 'copy-to-clipboard';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useUser } from '@gitroom/frontend/components/layout/user.context';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { Button } from '@gitroom/react/form/button';
import { LoadingComponent } from '@gitroom/frontend/components/layout/loading';
import { useVariables } from '@gitroom/react/helpers/variable.context';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';

interface InviteRow {
  id: string;
  note: string | null;
  expiresAt: string;
  usedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
  createdBy: { email: string } | null;
  usedBy: { email: string } | null;
}

// Status as words, so it doesn't depend on colour alone
const inviteStatus = (row: InviteRow) => {
  if (row.usedAt) return 'Used';
  if (row.revokedAt) return 'Revoked';
  if (new Date(row.expiresAt) < new Date()) return 'Expired';
  return 'Active';
};

const useInvitesList = () => {
  const fetch = useFetch();
  return useSWR<InviteRow[]>('/admin/invites', async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error('Failed to load invites');
    }
    return res.json();
  });
};

export const AdminInvitesComponent: FC = () => {
  const user = useUser();
  const fetch = useFetch();
  const toaster = useToaster();
  const { frontEndUrl } = useVariables();
  const { data, isLoading, error, mutate } = useInvitesList();

  const [note, setNote] = useState('');
  const [days, setDays] = useState(30);
  const [saving, setSaving] = useState(false);
  // The link of the invite just created: the token can't be read again later
  const [newLink, setNewLink] = useState('');

  // Creates an invite and shows its link once
  const createInvite = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch('/admin/invites', {
        method: 'POST',
        body: JSON.stringify({
          note: note.trim() || undefined,
          expiresInDays: days,
        }),
      });
      if (!res.ok) {
        toaster.show('Could not create the invite', 'warning');
        return;
      }
      const { token } = await res.json();
      const origin = frontEndUrl || window.location.origin;
      setNewLink(`${origin}/auth?invite=${token}`);
      setNote('');
      await mutate();
    } finally {
      setSaving(false);
    }
  }, [note, days, frontEndUrl, fetch, toaster, mutate]);

  const copyLink = useCallback(() => {
    copy(newLink);
    toaster.show('Invite link copied', 'success');
  }, [newLink, toaster]);

  // Revokes an unused invite after a confirmation
  const revokeInvite = useCallback(
    (row: InviteRow) => async () => {
      if (
        !(await deleteDialog(
          `Revoke the invite${
            row.note ? ` for ${row.note}` : ''
          }? The link will stop working.`,
          'Revoke'
        ))
      ) {
        return;
      }
      const res = await fetch(`/admin/invites/${row.id}`, { method: 'DELETE' });
      toaster.show(
        res.ok ? 'Invite revoked' : 'The invite was already used or revoked',
        res.ok ? 'success' : 'warning'
      );
      await mutate();
    },
    [fetch, toaster, mutate]
  );

  if (!user?.isSuperAdmin) {
    return (
      <div className="text-textColor p-[20px]">
        You do not have access to this page.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[16px] text-textColor">
      <div className="flex flex-col gap-[4px]">
        <h1 className="text-[20px] font-[700]">Invites</h1>
        <p className="text-[14px] text-textItemBlur">
          Each link can be used once, with email and password, while sign-up
          is closed (DISABLE_REGISTRATION=true). The person who opens it creates
          their own account and workspace, separate from everyone else.
        </p>
      </div>

      <div className="flex flex-wrap gap-[12px] items-end bg-newBgColorInner border border-newTableBorder rounded-[8px] p-[12px]">
        <label className="flex flex-col gap-[6px] text-[13px]">
          Who is it for (optional)
          <input
            value={note}
            maxLength={200}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Sam, youth media group"
            className="bg-newBgColorInner h-[44px] border border-newTableBorder rounded-[8px] px-[10px] text-[14px] text-textColor min-w-[260px]"
          />
        </label>
        <label className="flex flex-col gap-[6px] text-[13px]">
          Valid for (days)
          <input
            type="number"
            min={1}
            max={365}
            value={days}
            onChange={(e) =>
              setDays(Math.min(365, Math.max(1, Number(e.target.value) || 1)))
            }
            className="bg-newBgColorInner h-[44px] border border-newTableBorder rounded-[8px] px-[10px] text-[14px] text-textColor w-[120px]"
          />
        </label>
        <Button onClick={createInvite} loading={saving}>
          Create invite link
        </Button>
      </div>

      {!!newLink && (
        <div
          role="status"
          className="flex flex-col gap-[8px] border border-newTableBorder rounded-[8px] p-[12px] bg-newBgColor"
        >
          <div className="text-[14px] font-[600]">
            New invite link. Copy it now: it is not shown again.
          </div>
          <div className="flex flex-wrap gap-[8px] items-center">
            <code className="text-[13px] break-all flex-1 min-w-[200px]">
              {newLink}
            </code>
            <Button onClick={copyLink}>Copy link</Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <LoadingComponent />
      ) : error ? (
        <div className="text-red-600">Failed to load invites.</div>
      ) : !data || data.length === 0 ? (
        <div className="text-textItemBlur">No invites yet.</div>
      ) : (
        <div className="border border-newTableBorder rounded-[8px] overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="text-start border-b border-newTableBorder bg-newTableHeader">
                <th className="p-[10px] text-start">For</th>
                <th className="p-[10px] text-start">Status</th>
                <th className="p-[10px] text-start">Used by</th>
                <th className="p-[10px] text-start">Expires</th>
                <th className="p-[10px] text-start">Created</th>
                <th className="p-[10px]" />
              </tr>
            </thead>
            <tbody>
              {data.map((row) => {
                const status = inviteStatus(row);
                return (
                  <tr key={row.id} className="border-b border-newTableBorder">
                    <td className="p-[10px]">{row.note || '—'}</td>
                    <td className="p-[10px] font-[600]">{status}</td>
                    <td className="p-[10px] break-all">
                      {row.usedBy?.email || '—'}
                    </td>
                    <td className="p-[10px]">
                      {new Date(row.expiresAt).toLocaleDateString()}
                    </td>
                    <td className="p-[10px]">
                      {new Date(row.createdAt).toLocaleDateString()}
                      {row.createdBy?.email ? ` by ${row.createdBy.email}` : ''}
                    </td>
                    <td className="p-[10px] text-end">
                      {status === 'Active' && (
                        <Button secondary onClick={revokeInvite(row)}>
                          Revoke
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
