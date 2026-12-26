import { PeopleFolder } from './person';
import { Skeleton } from './skeleton';

export function PeopleLoading({ title, className }: { title: string; className?: string }) {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Memuat…</span>
      <Skeleton className="h-5 w-44 max-sm:hidden" />
      <PeopleFolder title={title} className={className}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3.5 border-b px-4 py-4 sm:px-7">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4 w-36" /><Skeleton className="h-3 w-44" /></div>
          </div>
        ))}
      </PeopleFolder>
    </div>
  );
}
