export const dynamic = 'force-dynamic';
import { Login } from '@gitroom/frontend/components/auth/login';
import { Metadata } from 'next';
import { brand } from '@gitroom/helpers/branding/branding';
export const metadata: Metadata = {
  title: `${brand.name} Login`,
  description: '',
};
export default async function Auth() {
  return <Login />;
}
