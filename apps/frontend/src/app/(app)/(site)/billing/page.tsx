export const dynamic = 'force-dynamic';
import { BillingComponent } from '@gitroom/frontend/components/billing/billing.component';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { brand } from '@gitroom/helpers/branding/branding';
export const metadata: Metadata = {
  title: `${brand.name} Billing`,
  description: '',
};
export default async function Page() {
  // Billing is off without Stripe keys; its API calls would fail
  if (!process.env.STRIPE_PUBLISHABLE_KEY) {
    redirect('/launches');
  }
  return (
    <div className="bg-newBgColorInner flex-1 flex-col flex p-[20px] gap-[12px]">
      <BillingComponent />
    </div>
  );
}
