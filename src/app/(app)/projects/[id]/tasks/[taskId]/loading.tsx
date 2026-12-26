import { Skeleton } from '@/components/skeleton';
import type { CSSProperties } from 'react';

export default function TaskLoading() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Memuat task…</span>
      <Skeleton className="h-5 w-44 max-sm:hidden" />
      <div aria-hidden="true" className="folder" style={{ '--folder': 'var(--border)' } as CSSProperties}>
        <div className="folder-tab w-32" />
        <div className="folder-body max-sm:p-2!">
          <div className="flex min-h-90 flex-col gap-4 rounded-md bg-surface p-4 lg:p-8">
            <Skeleton className="h-7 w-[55%]" />
            <Skeleton className="h-4 w-[80%]" />
            <Skeleton className="h-4 w-[62%]" />
            <Skeleton className="mt-4 h-11 w-full lg:max-w-160" />
            <Skeleton className="h-11 w-full lg:max-w-160" />
          </div>
        </div>
      </div>
    </div>
  );
}
