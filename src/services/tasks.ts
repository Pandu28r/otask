import { toDateText, todayWib } from '@/lib/dates';
import { db } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { isPrismaError } from '@/lib/prisma-error';
import type { CurrentUser } from '@/lib/session';
import { canMove, STATUS_LABEL } from '@/lib/status';
import { removeFiles } from '@/lib/storage';
import type { CreateTaskInput, TaskFilter, UpdateTaskInput } from '@/schemas/task';
import type { Prisma, TaskStatus } from '@prisma/client';
import { getProjectFor, getTaskFor } from './access';

const person = { select: { id: true, name: true } };

const cardSelect = {
  id: true, title: true, status: true, priority: true, dueDate: true,
  assignee: { select: { user: person } },
  statusChangedBy: person, statusChangedAt: true,
  _count: { select: { attachments: true } },
} satisfies Prisma.TaskSelect;

function toCard({ dueDate, assignee, _count, ...task }: Prisma.TaskGetPayload<{ select: typeof cardSelect }>) {
  return { ...task, dueDate: toDateText(dueDate), assignee: assignee.user, fileCount: _count.attachments };
}

export type TaskCard = ReturnType<typeof toCard>;

/** Every filter can be combined. The search looks at the title only. Nearest due date first. */
export async function listTasks(user: CurrentUser, projectId: string, { q, status, assigneeId }: TaskFilter = {}) {
  const { id } = await getProjectFor(user, projectId);
  const tasks = await db.task.findMany({
    where: {
      projectId: id, status, assigneeId,
      // Escaped, so a typed % or _ is searched as is
      title: q ? { contains: q.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' } : undefined,
    },
    orderBy: [{ dueDate: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }],
    select: cardSelect,
  });
  return tasks.map(toCard);
}

export async function getTask(user: CurrentUser, taskId: string) {
  const { task, project } = await getTaskFor(user, taskId);
  const found = await db.task.findUniqueOrThrow({
    where: { id: task.id },
    select: {
      ...cardSelect, description: true, createdAt: true, createdBy: person,
      attachments: { orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], select: { id: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true, uploadedBy: person } },
    },
  });
  const { dueDate, assignee, _count, ...rest } = found;
  return { ...rest, dueDate: toDateText(dueDate), assignee: assignee.user, fileCount: _count.attachments, project: { id: project.id, name: project.name } };
}

export type TaskDetail = Awaited<ReturnType<typeof getTask>>;

/** B-04: not before today in WIB. */
function checkDueDate(dueDate: string) {
  if (dueDate < todayWib()) throw new AppError(422, 'DUE_DATE_PAST', 'Ada isian yang belum benar', { dueDate: 'Pilih hari ini atau sesudahnya' });
}

/** B-02: the database refuses an assignee from outside the project. */
function assigneeError(error: unknown): never {
  if (isPrismaError(error, 'P2003')) throw new AppError(422, 'NOT_A_MEMBER', 'Ada isian yang belum benar', { assigneeId: 'Pilih anggota project ini' });
  throw error;
}

/** Always starts as To Do: that is the database default, and the input has no status. */
export async function createTask(user: CurrentUser, projectId: string, { dueDate, ...input }: CreateTaskInput) {
  const { id } = await getProjectFor(user, projectId);
  checkDueDate(dueDate);
  const task = await db.task
    .create({ data: { ...input, projectId: id, createdById: user.id, dueDate: new Date(dueDate) }, select: cardSelect })
    .catch(assigneeError);
  return toCard(task);
}

/** The due date is only checked when it changes, so a late task can still be edited (B-04). */
export async function updateTask(user: CurrentUser, taskId: string, { dueDate, ...input }: UpdateTaskInput) {
  const { task } = await getTaskFor(user, taskId);
  if (dueDate && dueDate !== toDateText(task.dueDate)) checkDueDate(dueDate);
  const updated = await db.task
    .update({ where: { id: task.id }, data: { ...input, dueDate: dueDate && new Date(dueDate) }, select: cardSelect })
    .catch(assigneeError);
  return toCard(updated);
}

export async function deleteTask(user: CurrentUser, taskId: string) {
  const { task } = await getTaskFor(user, taskId);
  const files = await db.$transaction(async (tx) => {
    // The locked row makes a simultaneous upload wait and then fail, so it cannot leave a file behind
    await tx.$queryRaw`SELECT 1 AS locked FROM tasks WHERE id = ${task.id}::uuid FOR UPDATE`;
    const rows = await tx.attachment.findMany({ where: { taskId: task.id }, select: { storageKey: true } });
    await tx.task.delete({ where: { id: task.id } });
    return rows;
  });
  await removeFiles(files.map((f) => f.storageKey));
}

/** The only way to change a status (B-03, B-12). Undo uses it too, with from and to swapped. */
export async function moveTask(user: CurrentUser, taskId: string, { from, to }: { from: TaskStatus; to: TaskStatus }) {
  const { task } = await getTaskFor(user, taskId);
  if (!canMove(from, to)) throw new AppError(422, 'INVALID_STEP', 'Status hanya bisa pindah satu langkah');

  // The status in WHERE makes the check and the write one step
  const { count } = await db.task.updateMany({
    where: { id: task.id, status: from },
    data: { status: to, statusChangedById: user.id, statusChangedAt: new Date() },
  });
  if (count === 1) return { id: task.id, status: to };

  const { status, statusChangedBy: mover } = await db.task.findUniqueOrThrow({
    where: { id: task.id },
    select: { status: true, statusChangedBy: { select: { id: true, name: true, role: true } } },
  });
  // The mover is empty when that account was deleted
  const who = !mover ? 'Orang lain' : mover.id === user.id ? 'Kamu' : mover.role === 'ADMIN' ? `${mover.name} (Admin)` : mover.name;
  throw new AppError(409, 'STATUS_CHANGED', `${who} lebih dulu memindahkan ini ke ${STATUS_LABEL[status]}`);
}
