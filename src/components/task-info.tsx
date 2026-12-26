import { describeDue } from '@/lib/due';
import { PRIORITY_LABEL } from '@/lib/status';
import type { TaskPriority } from '@prisma/client';
import { Icon } from './icon';

const DUE_STYLE = { late: 'font-bold text-late', today: 'font-bold text-ink', normal: '' };

export function DueDate({ date, today, done }: { date: string; today: string; done: boolean }) {
  const { tone, text } = describeDue(date, today, done);
  return <span className={`inline-flex items-center gap-1.5 ${DUE_STYLE[tone]}`}><Icon name="calendar" size={16} /><span><span className="sr-only">Tenggat: </span>{text}</span></span>;
}

const LEVEL: Record<TaskPriority, number> = { LOW: 1, MEDIUM: 2, HIGH: 3 };

/** One to three bars. The word always stands next to it. */
export function PriorityBars({ priority, onDark = false }: { priority: TaskPriority; onDark?: boolean }) {
  const off = onDark ? 'var(--mark-off-on-dark)' : 'var(--mark-off)';
  return (
    <span aria-hidden="true" className="inline-flex items-end gap-0.5">
      {[6, 9, 12].map((height, i) => <i key={height} className="w-1 rounded-[1px]" style={{ height, background: i < LEVEL[priority] ? (onDark ? '#FFFFFF' : 'var(--ink)') : off }} />)}
    </span>
  );
}

export function Priority({ priority }: { priority: TaskPriority }) {
  return <span className="inline-flex items-center gap-1.5"><PriorityBars priority={priority} /><span><span className="sr-only">Prioritas: </span>{PRIORITY_LABEL[priority]}</span></span>;
}
