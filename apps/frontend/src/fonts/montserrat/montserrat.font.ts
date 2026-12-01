// Montserrat, the heading and navigation font of the Stronger Communities
// theme, self-hosted (latin subset, weights 600-800; licence in OFL.txt).
// Exposed as --font-heading; src/app/global.scss applies it to headings and
// tailwind.config.cjs to the "font-heading" class.
import localFont from 'next/font/local';

export const montserrat = localFont({
  src: [{ path: './Montserrat.woff2', weight: '600 800', style: 'normal' }],
  variable: '--font-heading',
  display: 'swap',
});
