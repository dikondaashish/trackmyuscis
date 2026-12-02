import { CaseSkeleton } from "@/components/app/Skeletons";
import { LoadingBar, Skeleton } from "@/components/ui/Skeleton";
import { appPageWide } from "@/lib/ui";

export default function Loading() {
  return (
    <div className={appPageWide}>
      <LoadingBar />
      <Skeleton className="h-5 w-24" />
      <CaseSkeleton />
    </div>
  );
}
