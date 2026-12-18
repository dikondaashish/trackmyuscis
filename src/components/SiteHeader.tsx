import Image from "next/image";
import Link from "next/link";
import { HeaderShell } from "@/components/HeaderShell";
import { MobileMenu } from "@/components/MobileMenu";
import { PrimaryNav } from "@/components/PrimaryNav";
import { QuickSearch } from "@/components/QuickSearch";
import { AccountMenu, HeaderAction, SignInLink, SiteAccountProvider } from "@/components/SiteAccount";
import { HEADER_NAV } from "@/lib/nav";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue";

/**
 * 64px bar: logo left, menus centred on the page (a three-column grid from 1024px),
 * search, then Sign in and Sign up (or Dashboard and the account) right.
 */
export function SiteHeader() {
  return (
    <HeaderShell>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link
          href="/"
          aria-label="TrackMyUSCIS home"
          className={`flex min-h-11 min-w-0 items-center justify-self-start rounded-md ${focusRing}`}
        >
          <Image
            src="/brand/logo-primary.svg"
            alt="TrackMyUSCIS"
            width={1180}
            height={196}
            preload
            className="h-auto w-48 max-w-full min-[390px]:w-[217px] sm:w-[241px]"
          />
        </Link>

        <PrimaryNav entries={HEADER_NAV} />

        <SiteAccountProvider>
          <div className="flex shrink-0 items-center gap-1.5 justify-self-end sm:gap-2">
            <QuickSearch />
            <SignInLink
              className={`hidden min-h-10 items-center whitespace-nowrap rounded-lg border border-border bg-white px-3.5 text-small font-semibold text-midnight transition-[border-color,scale] duration-200 hover:border-blue active:scale-[0.98] lg:inline-flex ${focusRing}`}
            />
            <HeaderAction
              className={`inline-flex min-h-11 lg:min-h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-blue px-3 text-small font-semibold text-white transition-[background-color,scale] duration-200 hover:bg-midnight active:scale-[0.98] sm:px-4 lg:px-3.5 ${focusRing}`}
            />
            <AccountMenu />
            <MobileMenu entries={HEADER_NAV} />
          </div>
        </SiteAccountProvider>
      </div>
    </HeaderShell>
  );
}
