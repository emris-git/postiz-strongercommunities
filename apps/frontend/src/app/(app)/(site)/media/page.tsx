import { MediaLayoutComponent } from '@gitroom/frontend/components/new-layout/layout.media.component';
import { Metadata } from 'next';
import { brand } from '@gitroom/helpers/branding/branding';

export const metadata: Metadata = {
  title: `${brand.name} Media`,
  description: '',
};

export default async function Page() {
  return <MediaLayoutComponent />;
}
