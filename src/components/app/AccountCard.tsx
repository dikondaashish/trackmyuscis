"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BellRing, ChevronRight, ChevronUp, CircleHelp, LogOut, Settings } from "lucide-react";
import type { Account } from "@/lib/account";
import { focusRing } from "@/lib/ui";
import { planPrice } from "@/lib/billing/plans";

export function Avatar({
  initials,
  photoUrl = null,
  premium = false,
  size = "md",
}: {
  initials: string;
  photoUrl?: string | null;
  premium?: boolean;
  size?: "sm" | "md" | "nav" | "lg" | "xl";
}) {
  const [broken, setBroken] = useState(false);
  const px = { sm: 28, md: 32, nav: 40, lg: 48, xl: 72 }[size];
  const box = {
    sm: "size-7 text-caption",
    md: "size-8 text-caption",
    nav: "size-10 text-small font-semibold",
    lg: "size-12 text-body",
    xl: "size-18 text-h3",
  }[size];
  return (
    <span aria-hidden className="relative shrink-0">
      {photoUrl && !broken ? (
        <Image
          src={photoUrl}
          alt=""
          width={px}
          height={px}
          sizes={`${px}px`}
          onError={() => setBroken(true)}
          className={`rounded-full border border-blue/20 bg-ice object-cover ${box}`}
        />
      ) : (
        <span
          className={`flex items-center justify-center rounded-full border border-blue/20 bg-ice font-semibold text-blue ${box}`}
        >
          {initials}
        </span>
      )}
      {premium && (
        <span className="absolute -right-1 -bottom-1.5 rounded-md border-2 border-white bg-blue px-1 text-caption leading-4 font-semibold text-white">
          Pro
        </span>
      )}
    </span>
  );
}

const menuItem = `flex h-9 w-full cursor-pointer items-center gap-2.5 px-3 text-small text-midnight transition-colors duration-200 hover:bg-cloud ${focusRing}`;

/**
 * Who is signed in, at the bottom of the sidebar and of the phone menu. Opens a menu
 * upward with the name, email, Settings, Help & Support and Sign out.
 */
export function AccountCard({ account, onNavigate }: { account: Account; onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const premium = account.plan === "premium";

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    onNavigate?.();
  };

  return (
    <div ref={rootRef} className="relative">
      <div
        id={menuId}
        hidden={!open}
        className="menu-up absolute inset-x-0 bottom-full z-50 mb-1.5 overflow-hidden rounded-xl border border-border bg-white py-1.5 shadow-[0_12px_32px_-12px_rgb(16_34_61/0.25)]"
      >
        <div className="border-b border-border px-3 pt-1.5 pb-2.5">
          <p className="truncate text-small font-semibold text-midnight">{account.name ?? "Your account"}</p>
          {account.username && <p className="truncate text-caption font-medium text-blue">u/{account.username}</p>}
          <p className="truncate text-caption text-slate">{account.email}</p>
        </div>
        <ul className="py-1">
          <li>
            <Link href="/dashboard/settings" onClick={close} className={menuItem}>
              <Settings aria-hidden className="size-4 text-slate" />
              Settings
            </Link>
          </li>
          <li>
            <Link href="/dashboard/help" onClick={close} className={menuItem}>
              <CircleHelp aria-hidden className="size-4 text-slate" />
              Help &amp; Support
            </Link>
          </li>
        </ul>
        <form action="/auth/sign-out" method="post" className="border-t border-border pt-1">
          <button type="submit" className={`${menuItem} text-red hover:bg-red/5`}>
            <LogOut aria-hidden className="size-4" />
            Sign out
          </button>
        </form>
      </div>

      {account.canUpgrade && (
        <Link
          href="/dashboard/settings/subscription"
          onClick={close}
          className={`group/up mb-2 flex items-center gap-2.5 rounded-xl bg-midnight p-2.5 shadow-[0_8px_20px_-10px_rgb(16_34_61/0.6)] ${focusRing}`}
        >
          <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
            <BellRing className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-small font-semibold text-white">Email alerts</span>
            <span className="block truncate text-caption text-ice/70">From {planPrice("monthly")} a month</span>
          </span>
          <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-blue text-white transition-transform duration-200 group-hover/up:translate-x-0.5">
            <ChevronRight className="size-4" />
          </span>
        </Link>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Account menu for ${account.name ?? account.email}`}
        className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors duration-200 hover:bg-cloud ${
          open ? "bg-cloud" : ""
        } ${focusRing}`}
      >
        <Avatar initials={account.initials} photoUrl={account.photoUrl} premium={premium} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-small font-medium text-midnight">{account.email}</span>
          <span className={`block truncate text-caption ${premium || account.paid ? "font-semibold text-blue" : "text-slate"}`}>
            {account.planLabel}
          </span>
        </span>
        <ChevronUp
          aria-hidden
          className={`size-4 shrink-0 text-slate transition-[rotate] duration-200 ${open ? "" : "rotate-180"}`}
        />
      </button>
    </div>
  );
}

export function AccountCardSkeleton() {
  return (
    <div className="flex items-center gap-2.5 px-2 py-1.5" aria-hidden>
      <span className="skeleton size-8 rounded-full" />
      <div className="flex-1">
        <div className="skeleton h-3.5 w-32" />
        <div className="skeleton mt-1.5 h-3 w-16" />
      </div>
    </div>
  );
}
