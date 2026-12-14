import { Suspense } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthSwitchLink } from "@/components/auth/AuthSwitchLink";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, webPageSchema } from "@/lib/seo";
import { focusRing } from "@/lib/ui";
import { googleClientId } from "@/lib/auth";
import { SignUpForm } from "./SignUpForm";
import { SignUpIntro } from "./SignUpIntro";

export const metadata = pageMetadata({
  title: "Create an account",
  description: "Create a free TrackMyUSCIS account to save your USCIS receipt numbers and see them in one place.",
  path: "/sign-up",
  noindex: true,
});

export default function SignUpPage() {
  return (
    <>
      <JsonLd data={[webPageSchema({ name: "Create an account", description: "Create a TrackMyUSCIS account.", path: "/sign-up" })]} />
      <AuthShell
        title="Create your free account"
        intro={<SignUpIntro />}
        description={
          <>
            Already have one?{" "}
            <Suspense fallback={<Link href="/sign-in" className={`rounded font-semibold text-blue underline-offset-2 hover:underline ${focusRing}`}>Sign in</Link>}>
              <AuthSwitchLink href="/sign-in">Sign in</AuthSwitchLink>
            </Suspense>
          </>
        }
      >
        <Suspense>
          <SignUpForm googleClientId={googleClientId()} />
        </Suspense>
      </AuthShell>
    </>
  );
}
