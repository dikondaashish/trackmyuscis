"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { authErrorMessage } from "@/lib/auth";
import { createGoogleNonce } from "@/lib/google-identity";
import { btnSecondary } from "@/lib/ui";
import { Spinner } from "@/components/ui/Spinner";
import { rememberSignInMethod, useLastSignInMethod } from "@/lib/last-sign-in";
import { LastUsedBadge } from "./LastUsedBadge";
import { GoogleLogo } from "@/components/ui/GoogleLogo";
import { signupStep } from "@/lib/signup-events";
import { visitSource } from "@/lib/visit-source";

type Props = { clientId: string; next: string; context?: "signin" | "signup"; onError: (message: string) => void };

/**
 * Google sign-in. With a Google client ID it shows Google's own button, which fills in the
 * visitor's Google account ("Continue as Ashish") and signs in in a popup without leaving the
 * page. Without one, or if Google's script can't load, it falls back to the redirect flow.
 */
export function GoogleButton(props: Props) {
  const [failed, setFailed] = useState(false);
  const lastUsed = useLastSignInMethod() === "google" && props.context !== "signup";
  return (
    <div className="relative">
      {!props.clientId || failed ? (
        <GoogleRedirectButton {...props} />
      ) : (
        <GoogleIdentityButton {...props} onLoadFailed={() => setFailed(true)} />
      )}
      {lastUsed && <LastUsedBadge />}
    </div>
  );
}

function GoogleIdentityButton({ clientId, next, context = "signin", onError, onLoadFailed }: Props & { onLoadFailed: () => void }) {
  const slotRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const sourceRef = useRef<HTMLInputElement>(null);
  const initialized = useRef(false);
  const [ready, setReady] = useState(false);
  const [finishing, setFinishing] = useState(false);

  // Some in-app browsers silently block Google's script without firing onError.
  const fallback = useRef(onLoadFailed);
  useEffect(() => { fallback.current = onLoadFailed; }, [onLoadFailed]);
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => fallback.current(), 8000);
    return () => clearTimeout(timer);
  }, [ready]);

  const initialize = useCallback(async () => {
    const gis = window.google?.accounts.id;
    if (!gis || initialized.current) return;
    initialized.current = true;
    try {
      const { nonce, hashedNonce } = await createGoogleNonce();
      gis.initialize({
        client_id: clientId,
        nonce: hashedNonce,
        ux_mode: "popup",
        use_fedcm_for_button: true,
        button_auto_select: false,
        context,
        callback: async ({ credential }) => {
          setFinishing(true);
          if (context === "signup") signupStep("Google popup returned");
          try {
            const { error } = await createClient().auth.signInWithIdToken({ provider: "google", token: credential, nonce });
            if (error) {
              if (context === "signup") signupStep("Google error");
              onError(authErrorMessage(error));
              setFinishing(false);
              return;
            }
            // Supabase keeps only Google's full name; save the separate first and last names
            // from Google's token so the server can fill an empty profile name with them.
            const names = googleNames(credential);
            if (names) await createClient().auth.updateUser({ data: names });
            if (context === "signup") signupStep("Google authenticated");
            rememberSignInMethod("google");
            // The server records consent for a new account, then redirects with the new session cookie.
            if (sourceRef.current) sourceRef.current.value = JSON.stringify(visitSource());
            formRef.current?.requestSubmit();
          } catch {
            if (context === "signup") signupStep("Google error");
            setFinishing(false);
            onError("Google sign-in was interrupted. Try again or use email.");
          }
        },
      });
      setReady(true);
    } catch {
      onLoadFailed();
    }
  }, [clientId, context, onError, onLoadFailed]);

  // Google's button has a fixed pixel width, so redraw it whenever the card's width changes.
  useEffect(() => {
    const slot = slotRef.current;
    if (!ready || !slot) return;
    let lastWidth = 0;
    const observer = new ResizeObserver(() => {
      const width = Math.min(Math.floor(slot.clientWidth), 400);
      if (!width || width === lastWidth) return;
      lastWidth = width;
      slot.replaceChildren();
      window.google?.accounts.id.renderButton(slot, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        logo_alignment: "left",
        width,
      });
    });
    observer.observe(slot);
    return () => observer.disconnect();
  }, [ready]);

  return (
    <div className="relative flex min-h-11 w-full items-center justify-center" aria-busy={!ready || finishing}>
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => void initialize()} onError={onLoadFailed} />
      <div ref={slotRef} className="flex w-full justify-center" inert={finishing} />
      <form ref={formRef} action={`/auth/google/complete?${new URLSearchParams({ next })}`} method="post" hidden>
        {/* Saved only if this sign-in creates the account. */}
        <input ref={sourceRef} type="hidden" name="source" />
      </form>
      {(!ready || finishing) && (
        <div role="status" className="absolute inset-0 flex items-center justify-center gap-2 rounded-[10px] border border-border bg-white text-small text-slate">
          <LoaderCircle aria-hidden className="size-4 animate-spin motion-reduce:animate-none" />
          {finishing ? "Signing you in…" : "Loading Google sign-in…"}
        </div>
      )}
    </div>
  );
}

/** given_name / family_name from Google's ID token (already verified by Supabase above). */
function googleNames(credential: string): { given_name?: string; family_name?: string } | null {
  try {
    const part = credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(part.padEnd(part.length + ((4 - (part.length % 4)) % 4), "=")), (c) => c.charCodeAt(0));
    const claims = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
    const names: { given_name?: string; family_name?: string } = {};
    if (typeof claims.given_name === "string") names.given_name = claims.given_name;
    if (typeof claims.family_name === "string") names.family_name = claims.family_name;
    return Object.keys(names).length ? names : null;
  } catch {
    return null;
  }
}

/** Fallback: "Continue with Google" that leaves for Google and comes back to /auth/callback. */
function GoogleRedirectButton({ next, onError, context }: Props) {
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    if (context === "signup") signupStep("Google redirect");
    rememberSignInMethod("google");
    const callback = new URL("/auth/callback", window.location.origin);
    callback.searchParams.set("next", next);
    // The visit's source has to travel with the redirect: this page's memory is gone on return.
    const source = visitSource();
    if (source) callback.searchParams.set("source", JSON.stringify(source));
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback.toString() },
    });
    if (error) {
      if (context === "signup") signupStep("Google error");
      onError(authErrorMessage(error));
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={() => void signIn().catch(() => {
      setBusy(false);
      if (context === "signup") signupStep("Google error");
      onError("Could not open Google. Try again or use email.");
    })} disabled={busy} className={`${btnSecondary} w-full disabled:opacity-60`}>
      <GoogleLogo />
      {busy ? (
            <>
              <Spinner />
              Opening Google…
            </>
          ) : "Continue with Google"}
    </button>
  );
}

/** The "or" rule between Google and the email form. */
export function OrDivider() {
  return (
    <div className="my-4 flex items-center gap-4 text-small text-slate" aria-hidden>
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
