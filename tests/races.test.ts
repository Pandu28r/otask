import { db } from '@/lib/db';
import { removeMember } from '@/services/members';
import { createTask } from '@/services/tasks';
import { deleteUser, setRole } from '@/services/users';
import { beforeEach, describe, expect, it } from 'vitest';
import { makeProject, makeUser, resetDb } from './helpers';

beforeEach(resetDb);
const countAdmins = () => db.user.count({ where: { role: 'ADMIN' } });

describe('two requests at the same moment', () => {
  // Repeated, because one lucky order would prove nothing
  it.each([1, 2, 3, 4, 5])('always leaves an admin when two admins remove each other (%i)', async () => {
    const a = await makeUser('a', 'ADMIN');
    const b = await makeUser('b', 'ADMIN');
    const results = await Promise.allSettled([deleteUser(a, 'b'), deleteUser(b, 'a')]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(await countAdmins()).toBe(1);
  });

  it.each([1, 2, 3, 4, 5])('always leaves an admin when two admins demote each other (%i)', async () => {
    const a = await makeUser('a', 'ADMIN');
    const b = await makeUser('b', 'ADMIN');
    await Promise.allSettled([setRole(a, 'b', 'MEMBER'), setRole(b, 'a', 'MEMBER')]);
    expect(await countAdmins()).toBe(1);
  });

  it.each([1, 2, 3, 4, 5])('never leaves a task with someone outside the project (%i)', async () => {
    const owner = await makeUser('owner');
    const member = await makeUser('member');
    const { id } = await makeProject(owner, member);
    const input = { title: 'T', description: 'D', assigneeId: 'member', dueDate: '2099-01-01', priority: 'LOW' as const };
    const results = await Promise.allSettled([createTask(owner, id, input), removeMember(owner, id, 'member'), createTask(owner, id, input)]);
    for (const r of results) if (r.status === 'rejected') expect([409, 422]).toContain(r.reason.status);
    const members = (await db.projectMember.findMany({ where: { projectId: id } })).map((m) => m.userId);
    for (const task of await db.task.findMany({ where: { projectId: id } })) expect(members).toContain(task.assigneeId);
  });
});
