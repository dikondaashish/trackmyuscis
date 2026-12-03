import { Lock } from "lucide-react";

/**
 * The frame around a homepage product shot: an app window with the page's address and an
 * "Example" label, so made-up values never read as real (honest UI). The picture itself is
 * hidden from screen readers; `description` says in words what it shows.
 */
export function AppWindow({
  path,
  description,
  children,
  className = "",
}: {
  path: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <figure
      className={`overflow-hidden rounded-2xl border border-border bg-white shadow-[0_40px_80px_-48px_rgb(16_34_61/0.5),0_12px_24px_-18px_rgb(16_34_61/0.18)] ${className}`}
    >
      <figcaption className="sr-only">{description}</figcaption>
      <div aria-hidden className="flex items-center gap-3 border-b border-border bg-cloud px-3 py-2 sm:px-4">
        <span className="hidden gap-1.5 sm:flex">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </span>
        <span className="flex min-w-0 flex-1 items-center justify-center gap-1.5 truncate rounded-md border border-border bg-white px-3 py-1 text-caption text-slate">
          <Lock className="size-3 shrink-0" />
          <span className="truncate">trackmyuscis.com{path}</span>
        </span>
        <span className="shrink-0 rounded-full border border-border bg-white px-2 py-0.5 text-caption font-medium text-slate">
          Example
        </span>
      </div>
      <div aria-hidden>{children}</div>
    </figure>
  );
}
