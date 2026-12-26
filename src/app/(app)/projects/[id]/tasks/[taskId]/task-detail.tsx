'use client';

import { Avatar } from '@/components/avatar';
import { Icon } from '@/components/icon';
import { EmptyFolderIcon, FolderMove, StatusSteps, statusColor } from '@/components/status-folder';
import type { Person } from '@/components/task-fields';
import { PriorityBars } from '@/components/task-info';
import { hideToast, showToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import { dateWib } from '@/lib/dates';
import { describeTimeLeft, formatDate } from '@/lib/due';
import { firstName } from '@/lib/names';
import { NEXT_STEP, PREVIOUS_STEP, PRIORITY_LABEL, STATUS_LABEL } from '@/lib/status';
import type { TaskDetail } from '@/services/tasks';
import type { TaskStatus } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { UnsentPanel } from '../../(board)/board';
import { NoticeBar } from '../../(board)/task-card';
import { useMoves } from '../../(board)/use-moves';
import { Attachments } from './attachments';
import { DeleteTaskDialog } from './delete-task';
import { EditTaskDialog } from './edit-task';

type Props = { task: TaskDetail; members: Person[]; user: Person; today: string };

export function TaskDetailView({ task, members, user, today }: Props) {
  const router = useRouter();
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const deleteButton = useRef<HTMLButtonElement>(null);

  // The board's own status logic, for a board of one: same undo, conflict, and offline behavior
  const { tasks, notices, unsent, move, resend, closeNotice } = useMoves({
    serverTasks: useMemo(() => [task], [task]),
    user,
    onMoved: (moved, from, to, isUndo) => showToast({
      icon: <FolderMove from={from} to={to} />,
      title: moved.title,
      text: `${isUndo ? 'Kembali' : 'Pindah'} ke ${STATUS_LABEL[to]}`,
      action: isUndo ? undefined : { label: 'Urungkan', onClick: () => move({ ...moved, status: to }, from, true) },
    }),
    onGone: () => leave('Sudah dihapus, atau kamu tidak punya akses lagi'),
  });
  const status = tasks[0]?.status ?? task.status;
  const next = NEXT_STEP[status];
  const previous = PREVIOUS_STEP[status];
  const left = describeTimeLeft(task.dueDate, today, status === 'DONE');

  function leave(text: string) {
    showToast({ icon: <EmptyFolderIcon />, title: task.title, text });
    router.replace(`/projects/${task.project.id}`);
    // Also replaces the copy the browser keeps for its Back button
    router.refresh();
  }

  function start(to: TaskStatus) {
    hideToast(); // its Urungkan belongs to the move before this one
    move({ ...task, status }, to);
  }

  return (
    <>
      <section aria-label="Detail task" className="folder" style={{ '--folder': statusColor(status) } as CSSProperties}>
        <div className="flex items-end justify-between gap-3">
          <div className="folder-tab min-h-11! self-end! text-[17px]"><span className="sr-only">Status: </span>{STATUS_LABEL[status]}</div>
          <div className="mb-1.5 flex gap-1.5 sm:mb-2.5 sm:gap-2.5">
            <Button ref={editButton} variant="outline" className="max-sm:w-11 max-sm:px-0 sm:px-3.5" onClick={() => setDialog('edit')}><Icon name="edit" /><span className="max-sm:sr-only">Ubah task</span></Button>
            <Button ref={deleteButton} variant="outline" className="max-sm:w-11 max-sm:px-0 sm:px-3.5 sm:text-destructive" onClick={() => setDialog('delete')}><Icon name="trash" /><span className="max-sm:sr-only">Hapus<span className="sr-only"> task</span></span></Button>
          </div>
        </div>
        <div className="folder-body max-sm:p-2!">
          <div className="rounded-md bg-surface">
            {notices[task.id] && <NoticeBar notice={notices[task.id]} onClose={() => closeNotice(task.id)} />}
            <article className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_372px] lg:grid-rows-[auto_1fr]">
              <div className="flex min-w-0 flex-col gap-3 p-4 pb-3.5 lg:p-8 lg:pb-7">
                <h1 className="text-[23px] leading-[1.25] font-extrabold tracking-[-0.02em] break-words lg:text-[30px] lg:leading-[1.2]">{task.title}</h1>
                <p className="max-w-[62ch] text-base leading-[1.6] break-words whitespace-pre-line">{task.description}</p>
              </div>

              <aside aria-label="Status dan keterangan" className="flex min-w-0 flex-col gap-5.5 px-4 lg:row-span-2 lg:border-l lg:p-8">
                <div className="max-sm:hidden"><StatusSteps status={status} /></div>
                <div className="flex gap-2.5 max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-10 max-sm:border-t max-sm:bg-surface max-sm:px-3 max-sm:pt-2.5 max-sm:pb-3.5">
                  {previous && <Button variant="outline" size="lg" className="flex-1" onClick={() => start(previous.to)}>{!next && <Icon name="undo" />}{previous.label}</Button>}
                  {next && <Button size="lg" className="flex-1" onClick={() => start(next.to)}>{next.label}</Button>}
                </div>
                <dl className="max-lg:border-b">
                  <Row label="Assignee"><Avatar name={task.assignee.name} size={26} /><span className="min-w-0 break-words">{task.assignee.name}</span></Row>
                  <Row label="Tenggat">{formatDate(task.dueDate, true)}{left && <span className={left.late ? 'font-bold text-late' : 'font-medium text-muted-foreground'}>{left.text}</span>}</Row>
                  <Row label="Prioritas"><PriorityBars priority={task.priority} />{PRIORITY_LABEL[task.priority]}</Row>
                  <Row label="Dibuat">{task.createdBy && `${firstName(task.createdBy.name)}, `}{formatDate(dateWib(task.createdAt), true)}</Row>
                </dl>
              </aside>

              <Attachments task={task} status={status} />
            </article>
          </div>
        </div>
      </section>

      {unsent.length > 0 && <UnsentPanel items={unsent} onResend={resend} />}

      {/* Mounted only while open, so the form always starts from the saved task */}
      {dialog === 'edit' && <EditTaskDialog task={task} status={status} members={members} userId={user.id} today={today} onClose={() => setDialog(null)} onCloseAutoFocus={(e) => { e.preventDefault(); editButton.current?.focus(); }} />}
      <DeleteTaskDialog open={dialog === 'delete'} onOpenChange={(open) => setDialog(open ? 'delete' : null)} onCloseAutoFocus={(e) => { e.preventDefault(); deleteButton.current?.focus(); }} task={task} status={status} today={today} onDeleted={leave} />
    </>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-10.5 items-center gap-3 border-t py-1.5 lg:min-h-12">
      <dt className="w-24 shrink-0 text-sm text-muted-foreground lg:w-22">{label}</dt>
      <dd className="flex min-w-0 flex-wrap items-center gap-2 font-semibold">{children}</dd>
    </div>
  );
}
