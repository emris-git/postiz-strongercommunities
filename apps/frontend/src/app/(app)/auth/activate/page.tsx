export const dynamic = 'force-dynamic';
import { Metadata } from 'next';
import { Activate } from '@gitroom/frontend/components/auth/activate';
import { brand } from '@gitroom/helpers/branding/branding';
export const metadata: Metadata = {
  title: `${brand.name} - Activate your account`,
  description: '',
};
export default async function Auth() {
  return <Activate />;
}
