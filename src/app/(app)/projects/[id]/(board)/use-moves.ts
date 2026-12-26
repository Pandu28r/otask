'use client';

import { api } from '@/lib/api-client';
import { playMove, takePhoto, type CardPhoto } from '@/lib/card-motion';
import type { TaskCard } from '@/services/tasks';
import type { TaskStatus } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useRef, useState } from 'react';

type Person = { id: string; name: string };
export type Unsent = { id: string; title: string; from: TaskStatus; to: TaskStatus; offline: boolean };
/** Someone else was first (B-12). `by` is missing when that account was deleted. */
export type Notice = { text: string; by: string | null };

const without = <T,>(all: Record<string, T>, id: string) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== id));

type Options = {
  serverTasks: TaskCard[];
  user: Person;
  onMoved: (task: TaskCard, from: TaskStatus, to: TaskStatus, isUndo: boolean) => void;
  onGone: (task: TaskCard) => void;
};

/**
 * The tasks on the board and everything a status change can lead to. The card moves right away;
 * the server decides. Refused or not sent: the card goes to where it really is.
 */
export function useMoves({ serverTasks, user, onMoved, onGone }: Options) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const motion = useRef<{ photo: CardPhoto; id: string; from: TaskStatus; to: TaskStatus } | null>(null);
  const busy = useRef(new Set<string>());
  const [tasks, setTasks] = useState(serverTasks);
  const [seen, setSeen] = useState(serverTasks);
  const [moving, setMoving] = useState<Record<string, TaskStatus>>({});
  const [notices, setNotices] = useState<Record<string, Notice>>({});
  const [unsent, setUnsent] = useState<Unsent[]>([]);

  // Fresh data from the server wins, except for a card that is on its way right now
  if (seen !== serverTasks) {
    setSeen(serverTasks);
    setTasks(serverTasks.map((task) => (moving[task.id] ? { ...task, status: moving[task.id] } : task)));
  }

  useLayoutEffect(() => {
    const move = motion.current;
    motion.current = null;
    if (move && root.current) playMove(root.current, move.photo, move.id, move.from, move.to);
  });

  function place(id: string, from: TaskStatus, to: TaskStatus, change: Partial<TaskCard> = {}) {
    if (root.current && from !== to) motion.current = { photo: takePhoto(root.current, id), id, from, to };
    setTasks((all) => all.map((task) => (task.id === id ? { ...task, ...change, status: to } : task)));
  }

  function closeNotice(id: string) {
    setNotices((all) => without(all, id));
  }

  async function move(task: TaskCard, to: TaskStatus, isUndo = false) {
    const { id, status: from } = task;
    if (busy.current.has(id)) return; // one step at a time
    busy.current.add(id);
    setMoving((all) => ({ ...all, [id]: to }));
    setUnsent((all) => all.filter((item) => item.id !== id));
    closeNotice(id);
    place(id, from, to);

    const byMe = { statusChangedBy: { id: user.id, name: user.name }, statusChangedAt: new Date() };
    const keepUnsent = (offline: boolean) => {
      place(id, to, from);
      setUnsent((all) => [...all, { id, title: task.title, from, to, offline }]);
    };
    const succeed = () => {
      setTasks((all) => all.map((t) => (t.id === id ? { ...t, ...byMe } : t)));
      onMoved(task, from, to, isUndo);
    };

    const result = await api('PATCH', `/tasks/${id}/status`, { from, to });
    if (result.ok) succeed();
    else if (result.status === 409) {
      const latest = await api<Pick<TaskCard, 'status' | 'statusChangedBy'>>('GET', `/tasks/${id}`);
      if (!latest.ok) keepUnsent(latest.status === 0);
      // Our own earlier request did arrive, only its answer got lost
      else if (latest.data.status === to && latest.data.statusChangedBy?.id === user.id) succeed();
      else {
        const { status, statusChangedBy } = latest.data;
        place(id, to, status, { statusChangedBy });
        setNotices((all) => ({ ...all, [id]: { text: result.message, by: statusChangedBy?.name ?? null } }));
      }
    } else if (result.status === 404) {
      setTasks((all) => all.filter((t) => t.id !== id));
      onGone(task);
    } else keepUnsent(result.status === 0);

    busy.current.delete(id);
    setMoving((all) => without(all, id));
    // Also replaces the copy the browser keeps for its Back button
    if ((result.ok || result.status !== 0) && busy.current.size === 0) router.refresh();
  }

  function resend(item: Unsent) {
    const task = tasks.find((t) => t.id === item.id);
    // Moved or deleted since then: nothing left to send
    if (task?.status === item.from) move(task, item.to);
    else setUnsent((all) => all.filter((other) => other.id !== item.id));
  }

  return { root, tasks, notices, unsent, move, resend, closeNotice };
}
