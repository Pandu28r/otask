import { db } from '@/lib/db';
import { AppError, notFound } from '@/lib/errors';
import { isPrismaError } from '@/lib/prisma-error';
import type { CurrentUser } from '@/lib/session';
import { noTasks } from '@/lib/status';
import { getProjectFor } from './access';

/** Owner first, then by the day they joined, each with the tasks they hold per status. */
export async function listMembers(user: CurrentUser, projectId: string) {
  const project = await getProjectFor(user, projectId);
  const [members, byStatus] = await Promise.all([
    db.projectMember.findMany({
      where: { projectId: project.id },
      orderBy: [{ joinedAt: 'asc' }, { user: { name: 'asc' } }],
      select: { joinedAt: true, user: { select: { id: true, name: true, email: true } } },
    }),
    db.task.groupBy({ by: ['assigneeId', 'status'], where: { projectId: project.id }, _count: true }),
  ]);

  return members
    .map(({ user: member, joinedAt }) => {
      const taskCounts = noTasks();
      for (const row of byStatus) if (row.assigneeId === member.id) taskCounts[row.status] = row._count;
      return { ...member, joinedAt, isOwner: member.id === project.ownerId, taskCounts };
    })
    .sort((a, b) => Number(b.isOwner) - Number(a.isOwner));
}

export type Member = Awaited<ReturnType<typeof listMembers>>[number];

const emailError = (status: number, code: string, message: string) => new AppError(status, code, message, { email: message });

/** Only for people who already have an account (B-07). */
export async function addMember(user: CurrentUser, projectId: string, email: string) {
  const project = await getProjectFor(user, projectId, 'owner');
  const found = await db.user.findUnique({ where: { email }, select: { id: true, name: true, email: true } });
  if (!found) throw emailError(422, 'EMAIL_NOT_REGISTERED', 'Email ini belum terdaftar di Otask');
  try {
    await db.projectMember.create({ data: { projectId: project.id, userId: found.id } });
  } catch (error) {
    if (isPrismaError(error, 'P2002')) throw emailError(409, 'ALREADY_MEMBER', `${found.name} sudah jadi anggota project ini`);
    throw error;
  }
  return found;
}

/** The member's tasks go to the owner first, done ones too, then the membership goes (B-05, B-06). */
export async function removeMember(user: CurrentUser, projectId: string, userId: string) {
  const { id, ownerId } = await getProjectFor(user, projectId, 'owner');
  if (userId === ownerId) throw new AppError(422, 'OWNER', 'Owner tidak bisa dikeluarkan');
  try {
    const [moved] = await db.$transaction([
      db.task.updateMany({ where: { projectId: id, assigneeId: userId }, data: { assigneeId: ownerId } }),
      db.projectMember.delete({ where: { projectId_userId: { projectId: id, userId } } }),
    ]);
    return { movedTasks: moved.count };
  } catch (error) {
    if (isPrismaError(error, 'P2025')) throw notFound();
    if (isPrismaError(error, 'P2003')) throw new AppError(409, 'NEW_TASK', 'Orang ini baru saja mendapat task. Coba keluarkan lagi');
    throw error;
  }
}
