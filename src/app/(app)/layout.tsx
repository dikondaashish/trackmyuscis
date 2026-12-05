import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { after } from "next/server";
import { sendWelcomeOnce, isNewAccount } from "@/lib/email/send-welcome";
import { getAccount } from "@/lib/account";
import { focusRing } from "@/lib/ui";
import { AppNav, AppNavView } from "@/components/app/AppNav";
import { AccountCard, AccountCardSkeleton } from "@/components/app/AccountCard";
import { MobileAppMenu } from "@/components/app/MobileAppMenu";
import { StatusPicker } from "@/components/app/StatusPicker";

function Logo({ className = "h-6" }: { className?: string }) {
  return (
    <Link href="/dashboard" aria-label="TrackMyUSCIS dashboard" className={`flex min-h-10 items-center rounded-md ${focusRing}`}>
      <Image src="/brand/logo-primary.svg" alt="TrackMyUSCIS" width={1180} height={196} className={`${className} w-auto`} priority />
    </Link>
  );
}

async function SidebarAccount() {
  return <AccountCard account={await getAccount()} />;
}

async function SidebarNav() {
  return <AppNav status={(await getAccount()).visaStatus} />;
}

async function SidebarStatus() {
  const account = await getAccount();
  return <StatusPicker initial={account.visaStatus} from={account.visaStatusFrom} />;
}

async function MobileMenu() {
  return <MobileAppMenu account={await getAccount()} />;
}

/** Sends a brand-new account its welcome email once, after the page is sent. Renders nothing. */
async function WelcomeEmail() {
  const account = await getAccount();
  if (isNewAccount(account.createdAt)) after(() => sendWelcomeOnce(account.id));
  return null;
}

/**
 * The signed-in app: no marketing header or footer. A fixed sidebar from 1024px (logo,
 * navigation, and the account menu at the bottom), a top bar with a menu on smaller screens, and the page on cloud.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-1 bg-cloud">
      <a
        href="#main"
        className="skip-link rounded-[10px] bg-midnight px-4 py-3 text-small font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
      >
        Skip to main content
      </a>

      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-border bg-white px-3 py-4 lg:flex">
        <div className="px-1">
          <Logo className="h-8 max-w-full" />
        </div>
        <div className="mt-5 px-1">
          <Suspense fallback={<span className="skeleton block h-[54px] rounded-lg" />}>
            <SidebarStatus />
          </Suspense>
        </div>
        <div className="mt-5 flex-1 overflow-y-auto">
          <Suspense fallback={<AppNavView pathname="" />}>
            <SidebarNav />
          </Suspense>
        </div>
        <div className="border-t border-border pt-2">
          <Suspense fallback={<AccountCardSkeleton />}>
            <SidebarAccount />
          </Suspense>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-white px-4 sm:px-6 lg:hidden">
          <Logo />
          <Suspense fallback={<span className="skeleton size-8 rounded-full" />}>
            <MobileMenu />
          </Suspense>
        </header>
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Suspense fallback={null}>
          <WelcomeEmail />
        </Suspense>
      </div>
    </div>
  );
}
