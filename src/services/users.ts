import { db } from '@/lib/db';
import { AppError, forbidden } from '@/lib/errors';
import { isPrismaError } from '@/lib/prisma-error';
import type { CurrentUser } from '@/lib/session';
import type { Prisma, UserRole } from '@prisma/client';
import { requireAdmin } from './access';

/** Every user with what blocks or follows a delete: owned projects, and tasks held per project (F-19). */
export async function listUsers(user: CurrentUser) {
  requireAdmin(user);
  const [users, held] = await Promise.all([
    db.user.findMany({
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      select: { id: true, name: true, email: true, role: true, createdAt: true, ownedProjects: { orderBy: { name: 'asc' }, select: { id: true, name: true } } },
    }),
    db.task.groupBy({ by: ['assigneeId', 'projectId'], _count: true }),
  ]);
  const projects = await db.project.findMany({
    where: { id: { in: held.map((row) => row.projectId) } },
    orderBy: { name: 'asc' },
    select: { id: true, name: true, owner: { select: { id: true, name: true } } },
  });

  return users.map((u) => ({
    ...u,
    heldTasks: projects.flatMap((project) => {
      const row = held.find((h) => h.assigneeId === u.id && h.projectId === project.id);
      return row ? [{ project, count: row._count }] : [];
    }),
  }));
}

export type UserRow = Awaited<ReturnType<typeof listUsers>>[number];

/**
 * Locks every admin row, so two admins cannot demote or delete each other at the same time.
 * Whoever comes second waits here, and is refused if they are no longer an admin (B-08).
 */
async function lockAdmins(tx: Prisma.TransactionClient, actor: CurrentUser) {
  const admins = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM users WHERE role = 'ADMIN' ORDER BY id FOR UPDATE`;
  if (!admins.some((admin) => admin.id === actor.id)) throw forbidden();
  return admins;
}

export async function setRole(user: CurrentUser, userId: string, role: UserRole) {
  requireAdmin(user);
  return db.$transaction(async (tx) => {
    const admins = await lockAdmins(tx, user);
    if (role === 'MEMBER' && admins.length === 1 && admins[0].id === userId) {
      throw new AppError(422, 'LAST_ADMIN', 'Admin terakhir tidak bisa diturunkan');
    }
    return tx.user.update({ where: { id: userId }, data: { role }, select: { id: true, name: true, role: true } });
  });
}

/** Sessions, sign-in methods, and memberships go along through ON DELETE CASCADE. */
export async function deleteUser(user: CurrentUser, userId: string) {
  requireAdmin(user);
  if (userId === user.id) throw new AppError(422, 'SELF', 'Kamu tidak bisa menghapus akunmu sendiri');
  try {
    await db.$transaction(async (tx) => {
      await lockAdmins(tx, user);
      if (await tx.project.count({ where: { ownerId: userId } })) throw new AppError(422, 'OWNS_PROJECT', 'User ini masih punya project');
      await tx.$executeRaw`UPDATE tasks t SET assignee_id = p.owner_id, updated_at = now() FROM projects p WHERE p.id = t.project_id AND t.assignee_id = ${userId}`;
      await tx.user.delete({ where: { id: userId } });
    });
  } catch (error) {
    if (isPrismaError(error, 'P2003')) throw new AppError(409, 'USER_CHANGED', 'User ini baru saja mendapat task atau project. Coba lagi');
    throw error;
  }
}
