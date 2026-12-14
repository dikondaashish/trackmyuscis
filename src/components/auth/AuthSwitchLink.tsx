"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { focusRing } from "@/lib/ui";

/**
 * The "Create a free account" / "Sign in" link between the two account pages. It keeps the page
 * the person came from (?next=), so switching pages doesn't lose where they were going.
 */
export function AuthSwitchLink({ href, children }: { href: "/sign-in" | "/sign-up"; children: React.ReactNode }) {
  const next = useSearchParams().get("next");
  return (
    <Link
      href={next ? `${href}?${new URLSearchParams({ next })}` : href}
      className={`rounded font-semibold text-blue underline-offset-2 hover:underline ${focusRing}`}
    >
      {children}
    </Link>
  );
}
