import React from 'react';
import { brand } from '@gitroom/helpers/branding/branding';

// Logo with the product name, shown above the sign-in and sign-up forms.
export const LogoTextComponent = () => {
  return (
    <div className="flex items-center gap-[12px]">
      <img src="/logo.svg" alt="" width={44} height={44} />
      <span className="font-heading font-[800] text-[18px] leading-[1.15] text-newTextColor">
        {brand.name}
      </span>
    </div>
  );
};
