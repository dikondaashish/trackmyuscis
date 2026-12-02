import { Skeleton } from "@/components/ui/Skeleton";
import { appCard as card } from "@/lib/ui";

const rowCols = "sm:grid sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_6rem_1rem] sm:items-center sm:gap-5";

/** The cases list while it loads: the same header and table rows, in grey. */
export function CasesSkeleton() {
  return (
    <div role="status" aria-label="Loading your cases">
      <div className="flex items-end justify-between gap-4">
        <div>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-1.5 h-6 w-36" />
        </div>
        <Skeleton className="hidden h-9 w-28 rounded-lg sm:block" />
      </div>
      <div className={`${card} mt-4 overflow-hidden`}>
        <div className="hidden h-8 border-b border-border bg-cloud/60 sm:block" />
        <ul className="divide-y divide-border">
          {[0, 1, 2].map((i) => (
            <li key={i} className={`px-4 py-3.5 ${rowCols}`} style={{ opacity: 1 - i * 0.25 }}>
              <div>
                <Skeleton className="h-4 w-36" />
                <Skeleton className="mt-2 h-3 w-24" />
              </div>
              <Skeleton className="mt-3 h-4 w-32 sm:mt-0" />
              <Skeleton className="mt-3 h-6 w-28 rounded-full sm:mt-0" />
              <Skeleton className="hidden h-4 w-16 sm:block" />
              <span />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** One case while it loads: title, the status card, the numbers, the steps with the history, then the panels. */
export function CaseSkeleton() {
  return (
    <div role="status" aria-label="Loading case">
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Skeleton className="h-6 w-56 max-w-full" />
          <Skeleton className="mt-2 h-4 w-36" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="size-10 rounded-lg sm:h-9 sm:w-20" />
          <Skeleton className="size-10 rounded-lg sm:h-9 sm:w-24" />
        </div>
      </div>

      <div className={`${card} mt-3 overflow-hidden xl:grid xl:grid-cols-[minmax(0,1fr)_22rem]`}>
        <div className="p-4 sm:p-6">
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="mt-3 h-6 w-72 max-w-full" />
          <Skeleton className="mt-2 h-4 w-48" />
          <Skeleton className="mt-4 h-4 w-full max-w-lg" />
          <Skeleton className="mt-2 h-4 w-3/4 max-w-md" />
        </div>
        <div className="border-t border-border bg-cloud/60 p-4 sm:p-6 xl:border-t-0 xl:border-l">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${card} p-3.5 sm:p-4 ${i === 0 || i === 3 ? "max-sm:col-span-2" : ""}`}>
            <Skeleton className="h-7 w-32 max-w-full" />
            <Skeleton className="mt-3 h-6 w-24" />
            <Skeleton className="mt-2 h-3 w-full max-w-40" />
          </div>
        ))}
      </div>

      <div className={`${card} mt-3 overflow-hidden xl:grid xl:grid-cols-[minmax(0,1fr)_22rem]`}>
        <div className="p-4 sm:p-6">
          <Skeleton className="h-4 w-56 max-w-full" />
          <div className="mt-5 flex flex-col gap-3 md:flex-row md:justify-between">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 md:flex-1 md:flex-col md:gap-2">
                <Skeleton className="size-6 shrink-0 rounded-full" />
                <Skeleton className="h-4 w-32 md:w-20" />
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-border bg-cloud/60 p-4 sm:p-6 xl:border-t-0 xl:border-l">
          <Skeleton className="h-4 w-28" />
          {[0, 1].map((i) => (
            <div key={i} className="mt-4 flex gap-3">
              <Skeleton className="mt-1 size-[11px] shrink-0 rounded-full" />
              <div>
                <Skeleton className="h-4 w-44" />
                <Skeleton className="mt-1.5 h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className={`${card} p-4 sm:p-5`}>
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-4 h-5 w-80 max-w-full" />
          <Skeleton className="mt-2 h-4 w-64 max-w-full" />
          <Skeleton className="mt-5 h-2 w-full rounded-full" />
          {[0, 1].map((i) => (
            <div key={i} className="mt-5 flex justify-between gap-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-40" />
            </div>
          ))}
        </div>
        <div className={`${card} h-fit p-4 sm:p-5`}>
          <Skeleton className="h-4 w-32" />
          {[0, 1].map((i) => (
            <div key={i} className="mt-4">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="mt-1.5 h-4 w-40" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Settings while they load. */
export function SettingsSkeleton() {
  return (
    <div role="status" aria-label="Loading settings" className="flex flex-col gap-4">
      {[0, 1].map((i) => (
        <div key={i} className={`${card} p-4 sm:p-5`}>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-2 h-4 w-64 max-w-full" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-9 rounded-lg" />
            <Skeleton className="h-9 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
