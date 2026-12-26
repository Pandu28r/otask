import { Skeleton } from '@/components/skeleton';
import { statusColor } from '@/components/status-folder';
import { STATUS_LABEL, STATUSES } from '@/lib/status';
import type { CSSProperties } from 'react';

export default function BoardLoading() {
  return (
    <div role="status" className="flex flex-col gap-4 sm:gap-6">
      <span className="sr-only">Memuat task…</span>
      <Skeleton className="my-1.5 h-6 w-56" />
      <Skeleton className="h-11 rounded-md sm:max-w-105" />
      <div aria-hidden="true" className="flex items-start gap-4">
        {STATUSES.map((status) => (
          <div key={status} className={`folder flex-1 sm:max-w-120 ${status === 'IN_PROGRESS' ? '' : 'max-sm:hidden!'}`} style={{ '--folder': statusColor(status) } as CSSProperties}>
            <div className="folder-tab text-[17px]">{STATUS_LABEL[status]}</div>
            <div className="folder-body">
              <div className="flex flex-col gap-3.5 rounded-md bg-surface p-4">
                <Skeleton className="h-4 w-[72%]" />
                <Skeleton className="h-3 w-[48%]" />
                <div className="flex items-center gap-2"><Skeleton className="size-6.5 rounded-full" /><Skeleton className="h-3 w-[30%]" /></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
