// Work Sans, the body font of the Stronger Communities theme, self-hosted
// (latin subset, variable weight; licence in OFL.txt next to it).
// Used by the root layouts in src/app and new-layout/layout.component.tsx;
// exposed as --font-body for the "font-body" Tailwind class.
import localFont from 'next/font/local';

export const workSans = localFont({
  src: [
    { path: './WorkSans.woff2', weight: '400 700', style: 'normal' },
    { path: './WorkSans-Italic.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--font-body',
  display: 'swap',
});
