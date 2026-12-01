import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { brand } from '@gitroom/helpers/branding/branding';

export const metadata: Metadata = {
  title: `${brand.name} - Agent`,
  description: '',
};

export default async function Page() {
  return redirect('/agents/new');
}
