import { STATUS_LABEL } from '@/lib/status';
import type { TaskStatus } from '@prisma/client';

const NAME: Record<TaskStatus, string> = { TODO: 'todo', IN_PROGRESS: 'in-progress', DONE: 'done' };

/** Pale when there is nothing in it. */
export const statusColor = (status: TaskStatus, count = 1) => `var(--status-${NAME[status]}${count ? '' : '-pale'})`;

/** One column of the small board on a project card. */
export function MiniColumn({ status, count }: { status: TaskStatus; count: number }) {
  const background = statusColor(status, count);
  return (
    <div>
      <dt className="-mb-px flex items-end">
        <span className="flex min-h-6.5 items-center rounded-t-md px-2.25 pt-px text-[13px] font-bold whitespace-nowrap" style={{ background }}>{STATUS_LABEL[status]}</span>
        <svg aria-hidden="true" width="8" height="8" viewBox="0 0 12 12" className="shrink-0"><path d="M0 0v12h12A12 12 0 0 1 0 0z" fill={background} /></svg>
      </dt>
      <dd className="flex min-h-10 items-center rounded-md rounded-tl-none px-2.25 text-[22px] leading-none font-extrabold tabular-nums" style={{ background }}>{count}</dd>
    </div>
  );
}

/** A closed folder with a number on it. The status name must stand next to it. */
export function FolderCount({ status, count }: { status: TaskStatus; count: number }) {
  return (
    <span className="relative flex h-15 items-end">
      <svg aria-hidden="true" width="66" height="58" viewBox="0 0 34 30"><path d="M2.5 7.5a3 3 0 0 1 3-3h7.6l3 3.8h12.4a3 3 0 0 1 3 3v12.200a3 3 0 0 1-3 3h-23a3 3 0 0 1-3-3z" fill={statusColor(status, count)} /></svg>
      <span className="absolute inset-x-0 top-6.25 text-center text-[26px] leading-none font-extrabold tabular-nums">{count}</span>
    </span>
  );
}
