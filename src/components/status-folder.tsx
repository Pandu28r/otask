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

const FOLDER = 'M2.5 7.5a3 3 0 0 1 3-3h7.6l3 3.8h12.4a3 3 0 0 1 3 3v12.2a3 3 0 0 1-3 3h-23a3 3 0 0 1-3-3z';

export function FolderIcon({ status, width = 34 }: { status: TaskStatus; width?: number }) {
  return <svg aria-hidden="true" width={width} height={(width * 30) / 34} viewBox="0 0 34 30" className="shrink-0"><path d={FOLDER} fill={statusColor(status)} /></svg>;
}

/** Something that is gone. */
export function EmptyFolderIcon({ color = 'currentColor' }: { color?: string }) {
  return <svg aria-hidden="true" width="34" height="30" viewBox="0 0 34 30" className="shrink-0"><path d={FOLDER} fill="none" stroke={color} strokeWidth="2" strokeDasharray="3.5 3.5" strokeLinecap="round" /></svg>;
}

/** Folder, arrow, folder. Decorative: the text next to it says the same. */
export function FolderMove({ from, to, width }: { from: TaskStatus; to: TaskStatus; width?: number }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <FolderIcon status={from} width={width} />
      <svg aria-hidden="true" width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path className="arrow-draw" pathLength="1" d="M2 8h15M11.5 2.5L17 8l-5.5 5.5" /></svg>
      <FolderIcon status={to} width={width} />
    </span>
  );
}

/** A closed folder with a number on it. The status name must stand next to it. */
export function FolderCount({ status, count }: { status: TaskStatus; count: number }) {
  return (
    <span className="relative flex h-15 items-end">
      <svg aria-hidden="true" width="66" height="58" viewBox="0 0 34 30"><path d={FOLDER} fill={statusColor(status, count)} /></svg>
      <span className="absolute inset-x-0 top-6.25 text-center text-[26px] leading-none font-extrabold tabular-nums">{count}</span>
    </span>
  );
}
