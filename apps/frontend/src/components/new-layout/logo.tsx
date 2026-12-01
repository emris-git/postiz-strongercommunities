'use client';

import { brand } from '@gitroom/helpers/branding/branding';

// Sidebar logo: the Stronger Communities mark served from public/logo.svg.
export const Logo = () => {
  return (
    <img
      src="/logo.svg"
      alt={brand.name}
      width={60}
      height={60}
      className="mt-[8px] min-w-[60px] min-h-[60px]"
    />
  );
};
