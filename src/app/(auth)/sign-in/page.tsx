import { Suspense } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthSwitchLink } from "@/components/auth/AuthSwitchLink";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, webPageSchema } from "@/lib/seo";
import { focusRing } from "@/lib/ui";
import { googleClientId } from "@/lib/auth";
import { SignInForm } from "./SignInForm";

export const metadata = pageMetadata({
  title: "Sign in",
  description: "Sign in to TrackMyUSCIS to see the USCIS cases you saved in one place.",
  path: "/sign-in",
  noindex: true,
});

export default function SignInPage() {
  return (
    <>
      <JsonLd data={[webPageSchema({ name: "Sign in", description: "Sign in to TrackMyUSCIS.", path: "/sign-in" })]} />
      <AuthShell
        title="Sign in"
        description={
          <>
            New here?{" "}
            <Suspense fallback={<Link href="/sign-up" className={`rounded font-semibold text-blue underline-offset-2 hover:underline ${focusRing}`}>Create a free account</Link>}>
              <AuthSwitchLink href="/sign-up">Create a free account</AuthSwitchLink>
            </Suspense>
          </>
        }
      >
        <Suspense>
          <SignInForm googleClientId={googleClientId()} />
        </Suspense>
      </AuthShell>
    </>
  );
}
