import { FC } from 'react';
import clsx from 'clsx';
import { brand } from '@gitroom/helpers/branding/branding';

// "Built on Postiz" credit with a link to this app's source code.
// The app is AGPL-3.0: section 13 asks that everyone who uses it over a
// network can get the source, so this is shown on the sign-in pages
// (app/(app)/auth/layout.tsx) and in the app menu (new-layout/layout.component.tsx).
// The texts are not translated on purpose: translations rename "Postiz"
// to our product name, and the credit must keep the original name.
export const BuiltOnPostiz: FC<{ compact?: boolean; className?: string }> = ({
  compact,
  className,
}) => {
  const linkClass =
    'underline underline-offset-2 hover:text-newTextColor inline-flex items-center min-h-[44px]';
  return (
    <div
      className={clsx(
        'text-[12px] text-textItemBlur flex flex-wrap items-center justify-center gap-x-[6px] text-center',
        className
      )}
    >
      {compact ? (
        <a
          href={brand.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={clsx(
            linkClass,
            'flex-col leading-[1.2] min-w-[44px] text-[10px]'
          )}
          title={`Built on ${brand.upstreamName} (AGPL-3.0). Source code`}
        >
          <span>Built on {brand.upstreamName}</span>
          <span>Source</span>
        </a>
      ) : (
        <>
          <span>
            Built on{' '}
            <a
              href={brand.upstreamUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {brand.upstreamName}
            </a>
            , free software under AGPL-3.0.
          </span>
          <a
            href={brand.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Source code
          </a>
        </>
      )}
    </div>
  );
};
