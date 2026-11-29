/**
 * A section heading with an icon tile. `id` makes it a jump target that stops below the
 * sticky header (and the section bar on pages that have one).
 */
export function IconHeading({
  id,
  icon: Icon,
  className = "",
  children,
}: {
  id?: string;
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <h2 id={id} className={`flex items-center gap-3 text-h2 text-midnight ${id ? "jump-target scroll-mt-36" : ""} ${className}`}>
      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ice text-blue">
        <Icon className="size-5" />
      </span>
      {children}
    </h2>
  );
}
