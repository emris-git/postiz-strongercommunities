// Admin page /admin/invites: super admins create, list and revoke one-time
// sign-up links. UI in components/admin/admin-invites.component.tsx, API in
// apps/backend/src/api/routes/admin.controller.ts (/admin/invites).
export const dynamic = 'force-dynamic';
import { AdminInvitesComponent } from '@gitroom/frontend/components/admin/admin-invites.component';
import { Metadata } from 'next';
import { brand } from '@gitroom/helpers/branding/branding';

export const metadata: Metadata = {
  title: `${brand.name} Admin Invites`,
  description: '',
};

export default async function Page() {
  return (
    <div className="bg-newBgColorInner flex-1 flex-col flex p-[20px] gap-[12px]">
      <AdminInvitesComponent />
    </div>
  );
}
