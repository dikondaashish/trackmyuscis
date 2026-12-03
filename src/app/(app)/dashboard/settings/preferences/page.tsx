import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getAccount } from "@/lib/account";
import { caseEngineEnabled } from "@/lib/case-engine/client";
import { PAID_PLANS_LIVE } from "@/lib/billing/plans";
import { pageMetadata } from "@/lib/seo";
import { appPanel, appSectionTitle, focusRing } from "@/lib/ui";
import { SettingsSkeleton } from "@/components/app/Skeletons";
import { ComingSoonSwitch, PreferenceSwitch } from "../PreferenceSwitch";
import { DocumentLockSettings } from "../DocumentSettings";

export const metadata = pageMetadata({
  title: "Preferences",
  description: "Notification and privacy preferences for TrackMyUSCIS.",
  path: "/dashboard/settings/preferences",
  noindex: true,
});

const ABOUT = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/cookies", label: "Cookie Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/contact", label: "Contact us" },
];

export default function PreferencesPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <Preferences />
    </Suspense>
  );
}

async function Preferences() {
  const account = await getAccount("/dashboard/settings/preferences");
  const { emailNotifications, publicProfile, showActivityStatus, documentReminders } = account.preferences;

  return (
    <div className="stagger flex flex-col gap-4">
      <section aria-labelledby="notify-title" className={appPanel}>
        <h2 id="notify-title" className={appSectionTitle}>
          Case notifications
        </h2>
        <p className="mt-0.5 text-small text-slate">
          {caseEngineEnabled()
            ? PAID_PLANS_LIVE
              ? "We email you each time USCIS changes the status of a case with a plan. A case without a plan gets up to two short notes: when our prediction for it is ready, and the first time its status changes."
              : "We email you when USCIS changes the status of a saved case."
            : "Alerts start when automatic status updates launch. Your choice is saved now."}
        </p>
        <div className="mt-2 divide-y divide-border">
          <PreferenceSwitch
            userId={account.id}
            column="email_notifications"
            label="Email notifications"
            description={`Emails about your saved cases, sent to ${account.email}`}
            initial={emailNotifications}
          />
          <ComingSoonSwitch label="SMS notifications" description="Text alerts to your phone." />
        </div>
      </section>

      <section id="documents" aria-labelledby="documents-title" className={`${appPanel} jump-target`}>
        <h2 id="documents-title" className={appSectionTitle}>
          Documents
        </h2>
        <p className="mt-0.5 text-small text-slate">Manage your document vault security and expiry reminders.</p>
        <div className="mt-2 divide-y divide-border">
          <PreferenceSwitch
            userId={account.id}
            column="document_reminders"
            label="Expiry reminder emails"
            description={`60, 45, 30, 20, 10 and 5 days before, and on the day, to ${account.email}`}
            initial={documentReminders}
          />
          <DocumentLockSettings />
        </div>
      </section>

      <section aria-labelledby="privacy-title" className={appPanel}>
        <h2 id="privacy-title" className={appSectionTitle}>
          Privacy
        </h2>
        <p className="mt-0.5 text-small text-slate">
          Community features aren&apos;t live yet, so nobody else can see you today. These take effect when they launch.
        </p>
        <div className="mt-2 divide-y divide-border">
          <PreferenceSwitch
            userId={account.id}
            column="public_profile"
            label="Public profile"
            description="Show your community profile to other users."
            initial={publicProfile}
          />
          <PreferenceSwitch
            userId={account.id}
            column="show_activity_status"
            label="Show activity status"
            description="Let other users see when you were last active."
            initial={showActivityStatus}
          />
          <Link
            href="/privacy-choices"
            className={`group flex min-h-11 items-center justify-between gap-3 rounded py-3 ${focusRing}`}
          >
            <span className="min-w-0">
              <span className="block text-small font-medium text-midnight group-hover:text-blue">Your Privacy Choices</span>
              <span className="block text-small text-slate">
                We don&apos;t sell your information. See, correct or delete it.
              </span>
            </span>
            <ChevronRight
              aria-hidden
              className="size-4 shrink-0 text-slate transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </Link>
        </div>
      </section>

      <section aria-labelledby="about-title" className={appPanel}>
        <h2 id="about-title" className={appSectionTitle}>
          About
        </h2>
        <ul className="mt-2 divide-y divide-border">
          {ABOUT.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className={`group flex min-h-11 items-center justify-between rounded text-small font-medium text-midnight hover:text-blue ${focusRing}`}
              >
                {label}
                <ChevronRight
                  aria-hidden
                  className="size-4 text-slate transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
