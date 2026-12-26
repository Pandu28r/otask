import { db } from '@/lib/db';
import { AppError, forbidden, notFound } from '@/lib/errors';
import type { CurrentUser } from '@/lib/session';
import { z } from 'zod';

const isUuid = (id: string) => z.uuid().safeParse(id).success;

/**
 * Finds a project the user may open. Not a member and not an admin gets 404, never 403,
 * so nobody learns that the project exists. With 'owner', a plain member gets 403.
 */
export async function getProjectFor(user: CurrentUser, projectId: string, need: 'member' | 'owner' = 'member') {
  if (!isUuid(projectId)) throw notFound();
  const found = await db.project.findUnique({
    where: { id: projectId },
    select: { id: true, ownerId: true, name: true, description: true, members: { where: { userId: user.id }, select: { userId: true } } },
  });
  if (!found) throw notFound();

  const { members, ...project } = found;
  const isMember = members.length > 0;
  const canManage = user.role === 'ADMIN' || project.ownerId === user.id;
  if (!isMember && user.role !== 'ADMIN') throw notFound();
  if (need === 'owner' && !canManage) throw forbidden();
  return { ...project, isMember, canManage };
}

/** Task addresses carry no project id, so look up the task first and then check its project. */
export async function getTaskFor(user: CurrentUser, taskId: string) {
  if (!isUuid(taskId)) throw notFound();
  const task = await db.task.findUnique({ where: { id: taskId } });
  if (!task) throw notFound();
  return { task, project: await getProjectFor(user, task.projectId) };
}

/** Same for files: file, then task, then project. */
export async function getAttachmentFor(user: CurrentUser, attachmentId: string) {
  if (!isUuid(attachmentId)) throw notFound();
  const attachment = await db.attachment.findUnique({ where: { id: attachmentId } });
  if (!attachment) throw notFound();
  return { attachment, ...(await getTaskFor(user, attachment.taskId)) };
}

export function requireAdmin(user: CurrentUser) {
  if (user.role !== 'ADMIN') throw new AppError(403, 'ADMIN_ONLY', 'Hanya Admin yang bisa membuka ini');
}
