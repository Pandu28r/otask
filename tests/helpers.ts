import { db } from '@/lib/db';
import type { CurrentUser } from '@/lib/session';

export async function resetDb() {
  const [{ name }] = await db.$queryRaw<{ name: string }[]>`SELECT current_database()::text AS name`;
  if (name !== 'otask_test') throw new Error(`Refusing to empty "${name}"`);
  await db.$executeRaw`TRUNCATE users CASCADE`;
}

export async function makeUser(id: string, role: 'ADMIN' | 'MEMBER' = 'MEMBER'): Promise<CurrentUser> {
  return db.user.create({ data: { id, name: id, email: `${id}@contoh.id`, role }, select: { id: true, name: true, email: true, role: true } });
}

/** A project owned by the first user. The owner is always a member too. */
export function makeProject(owner: CurrentUser, ...members: CurrentUser[]) {
  return db.project.create({ data: { name: 'Project', ownerId: owner.id, members: { create: [owner, ...members].map((u) => ({ userId: u.id })) } } });
}

export function makeTask(projectId: string, assignee: CurrentUser) {
  return db.task.create({ data: { projectId, assigneeId: assignee.id, title: 'Task', description: 'Isi', priority: 'LOW', dueDate: new Date('2030-01-01') } });
}
