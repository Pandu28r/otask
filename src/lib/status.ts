import type { TaskPriority, TaskStatus } from '@prisma/client';

/** In working order. A task moves one step at a time, forward or back. */
export const STATUSES: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];
export const STATUS_LABEL: Record<TaskStatus, string> = { TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done' };
export const PRIORITY_LABEL: Record<TaskPriority, string> = { LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High' };

export function canMove(from: TaskStatus, to: TaskStatus) {
  return Math.abs(STATUSES.indexOf(from) - STATUSES.indexOf(to)) === 1;
}

type Step = { label: string; to: TaskStatus };
export const NEXT_STEP: Partial<Record<TaskStatus, Step>> = { TODO: { label: 'Mulai', to: 'IN_PROGRESS' }, IN_PROGRESS: { label: 'Selesai', to: 'DONE' } };
export const PREVIOUS_STEP: Partial<Record<TaskStatus, Step>> = { IN_PROGRESS: { label: 'Batal mulai', to: 'TODO' }, DONE: { label: 'Buka lagi', to: 'IN_PROGRESS' } };

export type StatusCounts = Record<TaskStatus, number>;
export const noTasks = (): StatusCounts => ({ TODO: 0, IN_PROGRESS: 0, DONE: 0 });
