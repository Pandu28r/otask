'use client';

import { FolderTabs } from '@/components/folder-tabs';
import { Icon } from '@/components/icon';
import { PageMessage } from '@/components/page-message';
import { EmptyFolderIcon, FolderMove, statusColor } from '@/components/status-folder';
import type { Person } from '@/components/task-fields';
import { hideToast, showToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import { firstName } from '@/lib/names';
import { STATUS_LABEL, STATUSES } from '@/lib/status';
import { useIsPhone } from '@/lib/use-is-phone';
import { taskFilterSchema, type TaskFilter } from '@/schemas/task';
import type { TaskCard } from '@/services/tasks';
import type { TaskStatus } from '@prisma/client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, type CSSProperties } from 'react';
import { BoardFilters } from './board-filters';
import { NoticeBar, TaskCardView } from './task-card';
import { useMoves, type Unsent } from './use-moves';

type Props = { projectId: string; tasks: TaskCard[]; members: Person[]; user: Person; today: string };

/** Wrong values in the address, or someone who is not a member anymore, count as no filter. */
function readFilter(address: URLSearchParams, members: Person[]): TaskFilter {
  const asked = taskFilterSchema.safeParse(Object.fromEntries(address)).data ?? {};
  return { ...asked, assigneeId: members.find((member) => member.id === asked.assigneeId)?.id };
}

export function Board({ projectId, tasks: serverTasks, members, user, today }: Props) {
  const isPhone = useIsPhone();
  // From the address, not from the server: with the Back button the browser reuses the page it got before the search
  const address = useSearchParams();
  const [filter, setFilter] = useState(() => readFilter(address, members));
  const { root, tasks, notices, unsent, move, resend, closeNotice } = useMoves({
    serverTasks,
    user,
    onMoved: (task, from, to, isUndo) => showToast({
      icon: <FolderMove from={from} to={to} />,
      title: task.title,
      text: `${isUndo ? 'Kembali' : 'Pindah'} ke ${STATUS_LABEL[to]}`,
      action: isUndo ? undefined : { label: 'Urungkan', onClick: () => move({ ...task, status: to }, from, true) },
    }),
    onGone: (task) => showToast({ icon: <EmptyFolderIcon />, title: task.title, text: 'Sudah dihapus, atau kamu tidak punya akses lagi' }),
  });
  const [tab, setTab] = useState<TaskStatus>(() => filter.status ?? (['IN_PROGRESS', 'TODO', 'DONE'] as const).find((s) => tasks.some((t) => t.status === s)) ?? 'TODO');

  /** Kept in the address too, so a reload or a shared link shows the same board. */
  function changeFilter(change: TaskFilter) {
    const next = { ...filter, ...change };
    setFilter(next);
    const query = new URLSearchParams(Object.entries(next).filter((entry): entry is [string, string] => Boolean(entry[1])));
    window.history.replaceState(null, '', query.size ? `?${query}` : window.location.pathname);
  }

  const words = filter.q?.trim().toLowerCase();
  const found = tasks.filter((task) => (!words || task.title.toLowerCase().includes(words)) && (!filter.assigneeId || task.assignee.id === filter.assigneeId));
  const columns = STATUSES.map((status) => ({ status, cards: found.filter((task) => task.status === status) }));
  const isFiltered = Boolean(words || filter.assigneeId);
  // Phones choose the status with the tabs, so there the status filter does not count
  const wide = columns.filter((column) => !filter.status || column.status === filter.status);
  const nothing = isPhone ? found.length === 0 : wide.every((column) => column.cards.length === 0);
  const allDone = tasks.length > 0 && !isFiltered && !filter.status && tasks.every((task) => task.status === 'DONE');

  function start(task: TaskCard, to: TaskStatus) {
    hideToast(); // its Urungkan belongs to the move before this one
    move(task, to);
  }

  const card = (task: TaskCard) => (
    <TaskCardView key={task.id} task={task} projectId={projectId} today={today} notice={notices[task.id]} onMove={(to) => start(task, to)} onCloseNotice={() => closeNotice(task.id)} />
  );
  const emptyColumn = <p className="px-2.5 py-5 text-center">Tidak ada task di sini.</p>;

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <BoardFilters filter={filter} onChange={changeFilter} members={members} />

      {allDone && <AllDone tasks={tasks} userId={user.id} />}

      {nothing ? (
        <PageMessage heading="h2" image="no-results" title="Tidak ada task yang cocok" text="Ubah kata kunci atau hapus filternya.">
          <Button variant="outline" onClick={() => changeFilter({ q: undefined, status: undefined, assigneeId: undefined })}><Icon name="close" size={18} />Hapus filter</Button>
        </PageMessage>
      ) : (
        // The server does not know the screen width, so the first paint holds both forms and CSS picks one
        <div ref={root} className="relative">
          {isPhone !== true && (
            <div className="flex flex-wrap items-start gap-4 max-sm:hidden">
              {wide.map(({ status, cards }) => (
                <section key={status} aria-label={STATUS_LABEL[status]} className="folder max-w-120 min-w-0 flex-[1_1_300px]" style={{ '--folder': statusColor(status) } as CSSProperties}>
                  <div className="folder-tab text-[17px]"><h2>{STATUS_LABEL[status]}</h2><span className="font-medium tabular-nums">{cards.length}</span></div>
                  <div data-col={status} className="folder-body flex flex-col gap-3">{cards.length ? cards.map(card) : emptyColumn}</div>
                </section>
              ))}
            </div>
          )}
          {isPhone !== false && (
            <div className="text-base sm:hidden">
              <FolderTabs
                label="Pilih status"
                open={tab}
                unit="cqw"
                color={statusColor(tab)}
                onPick={(id) => setTab(id as TaskStatus)}
                tabs={columns.map(({ status, cards }) => ({ id: status, name: STATUS_LABEL[status], width: status === 'IN_PROGRESS' ? 40 : 30, count: cards.length, mark: statusColor(status) }))}
                bodyStyle={{ minHeight: 320 }}
              >
                <div className="flex flex-col gap-2.5 text-[15px]">
                  {tasks.filter((task) => notices[task.id] && task.status !== tab).map((task) => (
                    // Someone moved it to a tab that is closed now, so the message stays where the user is looking
                    <div key={task.id} className="rounded-lg p-2" style={{ background: statusColor(task.status) }}>
                      <NoticeBar notice={notices[task.id]} onClose={() => closeNotice(task.id)} />
                      <p className="rounded-b-md bg-surface px-3.5 py-3 text-[17px] leading-[1.35] font-bold break-words">{task.title}</p>
                    </div>
                  ))}
                  {columns.find((column) => column.status === tab)!.cards.map(card)}
                  {!columns.find((column) => column.status === tab)!.cards.length && emptyColumn}
                </div>
              </FolderTabs>
            </div>
          )}
        </div>
      )}

      {unsent.length > 0 && <UnsentPanel items={unsent} onResend={resend} />}
    </div>
  );
}

function AllDone({ tasks, userId }: { tasks: TaskCard[]; userId: string }) {
  const time = (task: TaskCard) => (task.statusChangedAt ? new Date(task.statusChangedAt).getTime() : 0);
  const last = tasks.reduce((a, b) => (time(b) > time(a) ? b : a)).statusChangedBy;
  return (
    <div className="flex items-center gap-4 rounded-lg border bg-surface p-4 max-sm:flex-wrap">
      {/* eslint-disable-next-line @next/next/no-img-element -- small local SVG, nothing to optimize */}
      <img src="/illustrations/all-done.svg" alt="" width={120} height={88} className="max-sm:w-24" />
      <div className="min-w-0 flex-1">
        <h2 className="text-[17px] font-extrabold">Semua task selesai</h2>
        <p className="text-muted-foreground">{tasks.length} dari {tasks.length} task beres.{last && ` Terakhir diselesaikan ${last.id === userId ? 'kamu' : firstName(last.name)}.`}</p>
      </div>
      <Button asChild variant="outline" className="max-sm:w-full"><Link href="/dashboard">Lihat project lain</Link></Button>
    </div>
  );
}

/** Stays until every change is sent. The cards are back in their old place meanwhile. */
export function UnsentPanel({ items, onResend }: { items: Unsent[]; onResend: (item: Unsent) => void }) {
  return (
    <section role="alert" className="folder sticky bottom-21 z-10 w-full self-center sm:bottom-7 sm:max-w-145" style={{ '--folder': 'var(--danger)' } as CSSProperties}>
      <div className="folder-tab min-h-9! font-bold! text-white!">{items.length} perubahan belum tersimpan</div>
      <div className="folder-body p-2! sm:p-2.5!">
        <ul className="rounded-md bg-surface">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-3.5 py-3 not-last:border-b sm:gap-3.5 sm:p-5">
              <span className="max-sm:hidden"><FolderMove from={item.from} to={item.to} width={40} /></span>
              <div className="min-w-0 flex-1 leading-[1.4]">
                <strong className="block truncate text-base sm:text-[17px]">{item.title}</strong>
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground sm:text-[15px]">
                  <span className="text-ink sm:hidden"><FolderMove from={item.from} to={item.to} width={22} /></span>
                  <span className="max-sm:hidden">Belum terkirim karena {item.offline ? 'koneksi putus' : 'server bermasalah'}</span>
                  <span className="sm:hidden">{item.offline ? 'Koneksi putus' : 'Server bermasalah'}</span>
                </span>
              </div>
              <Button onClick={() => onResend(item)} className="max-sm:min-h-12 max-sm:px-4">Kirim lagi</Button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
