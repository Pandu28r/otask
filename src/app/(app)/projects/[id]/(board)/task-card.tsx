import { Avatar } from '@/components/avatar';
import { Icon } from '@/components/icon';
import { DueDate, Priority } from '@/components/task-info';
import { Button } from '@/components/ui/button';
import { firstName } from '@/lib/names';
import { NEXT_STEP, PREVIOUS_STEP } from '@/lib/status';
import type { TaskCard } from '@/services/tasks';
import type { TaskStatus } from '@prisma/client';
import Link from 'next/link';
import type { Notice } from './use-moves';

type Props = { task: TaskCard; projectId: string; today: string; notice?: Notice; onMove: (to: TaskStatus) => void; onCloseNotice: () => void };

export function TaskCardView({ task, projectId, today, notice, onMove, onCloseNotice }: Props) {
  const next = NEXT_STEP[task.status];
  const back = PREVIOUS_STEP[task.status];
  return (
    <article data-card={task.id} className="group relative isolate rounded-md bg-surface has-[h3_a:hover]:ring-2 has-[h3_a:hover]:ring-ink">
      {notice && <NoticeBar notice={notice} onClose={onCloseNotice} />}
      <div className="flex flex-col gap-1.5 px-3.5 pt-3.5 pb-2.5 sm:gap-2 sm:px-4 sm:pt-4 sm:pb-3">
        <div className="flex items-start gap-2">
          <h3 className="min-w-0 flex-1 text-[17px] leading-[1.35] font-bold break-words sm:text-base sm:leading-[1.4]">
            {/* The link covers the whole card. The buttons and the notice sit above it */}
            <Link href={`/projects/${projectId}/tasks/${task.id}`} className="outline-none! after:absolute after:inset-0 after:rounded-md focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-ink">{task.title}</Link>
          </h3>
          <Icon name="back" size={18} className="mt-0.5 shrink-0 rotate-180 text-muted-foreground group-has-[h3_a:hover]:text-ink" />
        </div>
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-sm text-muted-foreground sm:gap-x-4">
          <DueDate date={task.dueDate} today={today} done={task.status === 'DONE'} />
          <Priority priority={task.priority} />
          {task.fileCount > 0 && <span className="inline-flex items-center gap-1.5"><Icon name="paperclip" size={16} />{task.fileCount} file</span>}
        </div>
        <div className="flex min-h-11 flex-wrap items-center gap-2">
          <Avatar name={task.assignee.name} size={26} />
          <span className="flex-[1_0_auto] text-sm font-semibold"><span className="sr-only">Assignee: </span>{firstName(task.assignee.name)}</span>
          <div className="relative z-10 ml-auto flex gap-2">
            {back && <Button variant="outline" className="px-3 text-sm" aria-label={`${back.label}: ${task.title}`} onClick={() => onMove(back.to)}><Icon name="undo" size={18} className="shrink-0 max-sm:hidden" />{back.label}</Button>}
            {next && <Button variant="secondary" className="text-sm" aria-label={`${next.label}: ${task.title}`} onClick={() => onMove(next.to)}>{next.label}</Button>}
          </div>
        </div>
      </div>
    </article>
  );
}

export function NoticeBar({ notice, onClose }: { notice: Notice; onClose: () => void }) {
  return (
    <div role="alert" className="relative z-10 flex items-center gap-3 rounded-t-md bg-ink py-2 pr-2 pl-3.5 text-white sm:py-2.5 sm:pr-2.5 sm:pl-4">
      {notice.by && <span className="max-sm:hidden"><Avatar name={notice.by} size={30} /></span>}
      <span className="flex-1 leading-[1.35] font-semibold">{notice.text}</span>
      <button type="button" onClick={onClose} className="min-h-11 shrink-0 cursor-pointer rounded-md bg-surface px-3.5 font-bold text-ink hover:bg-muted focus-visible:outline-white">Oke</button>
    </div>
  );
}
