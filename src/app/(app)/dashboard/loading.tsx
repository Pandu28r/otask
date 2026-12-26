import { Skeleton } from '@/components/skeleton';

export default function DashboardLoading() {
  return (
    <div role="status" className="flex flex-col gap-3.5 sm:gap-6">
      <span className="sr-only">Memuat project…</span>
      <Skeleton className="my-1.5 h-6 w-44" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex flex-col gap-3.5 rounded-lg border bg-surface p-4.5">
            <Skeleton className="h-4.5 w-3/5" />
            <Skeleton className="h-3" />
            <div className="grid grid-cols-3 gap-1.5">{[1, 2, 3].map((m) => <Skeleton key={m} className="h-14" />)}</div>
            <div className="flex items-center gap-2"><Skeleton className="size-7.5 rounded-full" /><Skeleton className="h-3 w-[36%]" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
