import { getT } from '@gitroom/react/translation/get.translation.service.backend';

export const dynamic = 'force-dynamic';
import { ReactNode } from 'react';
import loadDynamic from 'next/dynamic';
import { AttributionComponent } from '@gitroom/frontend/components/auth/attribution.component';
import { LogoTextComponent } from '@gitroom/frontend/components/ui/logo-text.component';
import { BuiltOnPostiz } from '@gitroom/frontend/components/layout/built.on.postiz';
import { MantineWrapper } from '@gitroom/react/helpers/mantine.wrapper';
import { Toaster } from '@gitroom/react/toaster/toaster';
const ReturnUrlComponent = loadDynamic(() => import('./return.url.component'));
export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  const t = await getT();

  return (
    <MantineWrapper>
      <Toaster />
      <div className="bg-newBgColor flex flex-1 p-[12px] gap-[12px] min-h-screen w-screen text-newTextColor">
        {/*<style>{`html, body {overflow-x: hidden;}`}</style>*/}
        <ReturnUrlComponent />
        <AttributionComponent />
        <div className="flex flex-col py-[40px] px-[20px] flex-1 lg:w-[600px] lg:flex-none rounded-card p-[12px] bg-newBgColorInner">
          <div className="w-full max-w-[440px] mx-auto justify-center gap-[20px] h-full flex flex-col">
            <LogoTextComponent />
            <div className="flex">{children}</div>
            <BuiltOnPostiz />
          </div>
        </div>
        <div className="flex-1 hidden lg:flex flex-col justify-center rounded-card bg-headerBg text-headerText px-[64px]">
          <h2 className="text-[44px] font-[800] leading-[1.1] max-w-[560px]">
            {t(
              'sc_auth_headline',
              'Share your story everywhere, from one place.'
            )}
          </h2>
          <p className="text-[18px] mt-[20px] max-w-[520px]">
            {t(
              'sc_auth_description',
              'Upload a photo or short video once, write your caption, and post it to Instagram, Facebook, TikTok, YouTube and Bluesky now or on a schedule.'
            )}
          </p>
        </div>
      </div>
    </MantineWrapper>
  );
}
