import { LifetimeDeal } from '@gitroom/frontend/components/billing/lifetime.deal';
export const dynamic = 'force-dynamic';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { brand } from '@gitroom/helpers/branding/branding';
export const metadata: Metadata = {
  title: `${brand.name} Lifetime deal`,
  description: '',
};
export default async function Page() {
  // Billing is off without Stripe keys; its API calls would fail
  if (!process.env.STRIPE_PUBLISHABLE_KEY) {
    redirect('/launches');
  }
  return <LifetimeDeal />;
}
