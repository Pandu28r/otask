import { todayWib } from '@/lib/dates';
import { db } from '@/lib/db';
import type { CurrentUser } from '@/lib/session';
import { noTasks } from '@/lib/status';
import { removeFiles } from '@/lib/storage';
import type { ProjectInput } from '@/schemas/project';
import { getProjectFor } from './access';

const person = { select: { id: true, name: true } };

/** Members see the projects they own or joined, admins see every project (B-01). */
export async function listProjects(user: CurrentUser) {
  const projects = await db.project.findMany({
    where: user.role === 'ADMIN' ? {} : { members: { some: { userId: user.id } } },
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    select: {
      id: true, name: true, description: true, createdAt: true, owner: person,
      members: { orderBy: [{ joinedAt: 'asc' }, { user: { name: 'asc' } }], select: { user: person } },
    },
  });

  const inThese = { projectId: { in: projects.map((p) => p.id) } };
  const [byStatus, late] = await Promise.all([
    db.task.groupBy({ by: ['projectId', 'status'], where: inThese, _count: true }),
    db.task.groupBy({ by: ['projectId'], where: { ...inThese, status: { not: 'DONE' }, dueDate: { lt: new Date(todayWib()) } }, _count: true }),
  ]);

  return projects.map((project) => {
    const taskCounts = noTasks();
    for (const row of byStatus) if (row.projectId === project.id) taskCounts[row.status] = row._count;
    const members = project.members.map((m) => m.user);
    return {
      ...project,
      members,
      taskCounts,
      lateCount: late.find((row) => row.projectId === project.id)?._count ?? 0,
      isMember: members.some((m) => m.id === user.id),
    };
  });
}

/** One project with the numbers its delete confirmation shows (F-07). */
export async function getProject(user: CurrentUser, projectId: string) {
  const access = await getProjectFor(user, projectId);
  const [project, byStatus, fileCount] = await Promise.all([
    db.project.findUniqueOrThrow({ where: { id: access.id }, select: { createdAt: true, owner: person, members: { orderBy: [{ joinedAt: 'asc' }, { user: { name: 'asc' } }], select: { user: person } } } }),
    db.task.groupBy({ by: ['status'], where: { projectId: access.id }, _count: true }),
    db.attachment.count({ where: { task: { projectId: access.id } } }),
  ]);
  const taskCounts = noTasks();
  for (const row of byStatus) taskCounts[row.status] = row._count;

  return {
    id: access.id, name: access.name, description: access.description, createdAt: project.createdAt, owner: project.owner,
    members: project.members.map((m) => m.user), taskCounts, fileCount, isMember: access.isMember, canManage: access.canManage,
  };
}

/** The creator becomes the owner and also gets a member row, in one write (B-06). */
export async function createProject(user: CurrentUser, input: ProjectInput) {
  return db.project.create({
    data: { ...input, ownerId: user.id, members: { create: { userId: user.id } } },
    select: { id: true, name: true, description: true },
  });
}

export async function updateProject(user: CurrentUser, projectId: string, input: ProjectInput) {
  const { id } = await getProjectFor(user, projectId, 'owner');
  return db.project.update({ where: { id }, data: input, select: { id: true, name: true, description: true } });
}

/** Tasks and file rows go along through ON DELETE CASCADE. Files on disk go last. */
export async function deleteProject(user: CurrentUser, projectId: string) {
  const { id } = await getProjectFor(user, projectId, 'owner');
  const files = await db.$transaction(async (tx) => {
    // Locked rows make a simultaneous upload wait and then fail, so it cannot leave a file behind
    await tx.$queryRaw`SELECT 1 AS locked FROM projects WHERE id = ${id}::uuid FOR UPDATE`;
    await tx.$queryRaw`SELECT 1 AS locked FROM tasks WHERE project_id = ${id}::uuid ORDER BY id FOR UPDATE`;
    const rows = await tx.attachment.findMany({ where: { task: { projectId: id } }, select: { storageKey: true } });
    await tx.project.delete({ where: { id } });
    return rows;
  });
  await removeFiles(files.map((f) => f.storageKey));
}

export type ProjectSummary = Awaited<ReturnType<typeof listProjects>>[number];
export type ProjectDetail = Awaited<ReturnType<typeof getProject>>;
