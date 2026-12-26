import { toDateText } from '@/lib/dates';
import { db } from '@/lib/db';
import { MAX_FILE_BYTES } from '@/lib/files';
import type { CurrentUser } from '@/lib/session';
import type { CreateTaskInput } from '@/schemas/task';
import { addAttachment, deleteAttachment, readAttachment } from '@/services/attachments';
import { addMember, listMembers, removeMember } from '@/services/members';
import { createProject, deleteProject, getProject, listProjects, updateProject } from '@/services/projects';
import { createTask, deleteTask, getTask, listTasks, moveTask, updateTask } from '@/services/tasks';
import { deleteUser, listUsers, setRole } from '@/services/users';
import { readdir } from 'node:fs/promises';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeProject, makeUser, resetDb } from './helpers';

let admin: CurrentUser, owner: CurrentUser, member: CurrentUser, outsider: CurrentUser;
let projectId: string;
const input = (more: Partial<CreateTaskInput> = {}): CreateTaskInput => ({ title: 'Task', description: 'Isi', assigneeId: 'member', dueDate: '2099-01-01', priority: 'LOW', ...more });

beforeEach(async () => {
  await resetDb();
  admin = await makeUser('admin', 'ADMIN');
  owner = await makeUser('owner');
  member = await makeUser('member');
  outsider = await makeUser('outsider');
  projectId = (await makeProject(owner, member)).id;
});

describe('1. status', () => {
  let id: string;
  beforeEach(async () => { id = (await createTask(owner, projectId, input())).id; });

  it('starts as To Do and refuses a jump', async () => {
    expect((await getTask(owner, id)).status).toBe('TODO');
    await expect(moveTask(owner, id, { from: 'TODO', to: 'DONE' })).rejects.toMatchObject({ status: 422, code: 'INVALID_STEP' });
    await expect(moveTask(owner, id, { from: 'DONE', to: 'TODO' })).rejects.toMatchObject({ status: 422 });
    expect((await getTask(owner, id)).status).toBe('TODO');
  });

  it('moves one step forward and back, and records who did it', async () => {
    for (const [from, to] of [['TODO', 'IN_PROGRESS'], ['IN_PROGRESS', 'DONE'], ['DONE', 'IN_PROGRESS'], ['IN_PROGRESS', 'TODO']] as const) {
      await moveTask(member, id, { from, to });
      expect(await getTask(owner, id)).toMatchObject({ status: to, statusChangedBy: { id: 'member' } });
    }
  });

  it('gives the second of two people a 409 that names the first', async () => {
    const move = { from: 'TODO', to: 'IN_PROGRESS' } as const;
    const results = await Promise.allSettled([moveTask(owner, id, move), moveTask(member, id, move)]);
    const refused = results.filter((r) => r.status === 'rejected');
    expect(refused).toHaveLength(1);
    expect(refused[0].reason).toMatchObject({ status: 409, message: expect.stringMatching(/^(owner|member) lebih dulu memindahkan ini ke In Progress$/) });
  });

  it('names an admin as admin, yourself as "Kamu", and a deleted account as "Orang lain"', async () => {
    const stale = (user: CurrentUser) => moveTask(user, id, { from: 'TODO', to: 'IN_PROGRESS' });
    await stale(admin);
    await expect(stale(owner)).rejects.toMatchObject({ message: 'admin (Admin) lebih dulu memindahkan ini ke In Progress' });
    await expect(stale(admin)).rejects.toMatchObject({ message: 'Kamu lebih dulu memindahkan ini ke In Progress' });
    await db.user.delete({ where: { id: 'admin' } });
    await expect(stale(owner)).rejects.toMatchObject({ message: 'Orang lain lebih dulu memindahkan ini ke In Progress' });
  });
});

describe('2. due date', () => {
  // 00:30 on 28 December in WIB, while UTC is still on the 27th
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-27T17:30:00Z') }); });
  afterEach(() => { vi.useRealTimers(); });

  it('refuses yesterday and accepts today, by the WIB calendar', async () => {
    await expect(createTask(owner, projectId, input({ dueDate: '2026-12-27' }))).rejects.toMatchObject({ status: 422, fields: { dueDate: expect.any(String) } });
    expect((await createTask(owner, projectId, input({ dueDate: '2026-12-28' }))).dueDate).toBe('2026-12-28');
  });

  it('lets a late task be edited, but not moved to another past date', async () => {
    const { id } = await createTask(owner, projectId, input({ dueDate: '2026-12-28' }));
    vi.setSystemTime(new Date('2027-01-05T03:00:00Z'));
    expect(await updateTask(member, id, { title: 'Baru', dueDate: '2026-12-28' })).toMatchObject({ title: 'Baru', dueDate: '2026-12-28' });
    await expect(updateTask(member, id, { dueDate: '2026-12-29' })).rejects.toMatchObject({ status: 422 });
    expect(toDateText((await db.task.findUniqueOrThrow({ where: { id } })).dueDate)).toBe('2026-12-28');
  });
});

describe('3. assignee', () => {
  it('refuses someone from outside the project, on create and on edit', async () => {
    await expect(createTask(owner, projectId, input({ assigneeId: 'outsider' }))).rejects.toMatchObject({ status: 422, fields: { assigneeId: expect.any(String) } });
    const { id } = await createTask(owner, projectId, input());
    await expect(updateTask(owner, id, { assigneeId: 'outsider' })).rejects.toMatchObject({ status: 422 });
    expect((await getTask(owner, id)).assignee.id).toBe('member');
  });

  it('hands every task to the owner when a member leaves, done ones too', async () => {
    const { id } = await createTask(owner, projectId, input());
    await moveTask(owner, id, { from: 'TODO', to: 'IN_PROGRESS' });
    await moveTask(owner, id, { from: 'IN_PROGRESS', to: 'DONE' });
    await createTask(owner, projectId, input());
    expect(await removeMember(owner, projectId, 'member')).toEqual({ movedTasks: 2 });
    expect((await listTasks(owner, projectId)).map((t) => t.assignee.id)).toEqual(['owner', 'owner']);
    await expect(removeMember(admin, projectId, 'owner')).rejects.toMatchObject({ status: 422, code: 'OWNER' });
  });
});

describe('4. upload', () => {
  const pdf = (size = 20) => Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(size - 9)]);
  const onDisk = () => readdir(process.env.UPLOAD_DIR!).then((files) => files.length, () => 0);
  let taskId: string;
  beforeEach(async () => { taskId = (await createTask(owner, projectId, input())).id; });

  it('accepts exactly 2 MB and refuses one byte more', async () => {
    expect((await addAttachment(member, taskId, { name: 'a.pdf', bytes: pdf(MAX_FILE_BYTES) })).sizeBytes).toBe(2_097_152);
    await expect(addAttachment(member, taskId, { name: 'a.pdf', bytes: pdf(MAX_FILE_BYTES + 1) })).rejects.toMatchObject({ status: 413 });
  });

  it('looks at the content, not the name', async () => {
    const before = await onDisk();
    for (const bytes of [Buffer.from('MZ\x90\x00 program'), Buffer.from('<html>'), Buffer.from('PK\x03\x04 zip'), Buffer.alloc(0)]) {
      await expect(addAttachment(member, taskId, { name: 'laporan.pdf', bytes })).rejects.toMatchObject({ status: 422 });
    }
    expect(await onDisk()).toBe(before);
  });

  it('knows all four types', async () => {
    const docx = Buffer.from('PK\x03\x04 [Content_Types].xml word/document.xml', 'latin1');
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]);
    const saved = [];
    for (const [name, bytes] of [['a.pdf', pdf()], ['b.png', png], ['c.JPEG', Buffer.from([0xff, 0xd8, 0xff, 0xe0])], ['d.docx', docx]] as const) saved.push((await addAttachment(member, taskId, { name, bytes })).originalName);
    expect(saved).toEqual(['a.pdf', 'b.png', 'c.JPEG', 'd.docx']);
  });

  it('gives the same bytes back, and removes files with their file, task, or project', async () => {
    const start = await onDisk();
    const add = async (id: string) => (await addAttachment(member, id, { name: 'a.pdf', bytes: pdf() })).id;
    const first = await add(taskId);
    expect((await readAttachment(owner, first)).bytes.equals(pdf())).toBe(true);
    await deleteAttachment(member, first);
    expect(await onDisk()).toBe(start);
    await add(taskId);
    await deleteTask(member, taskId);
    expect(await onDisk()).toBe(start);
    await add((await createTask(owner, projectId, input())).id);
    await deleteProject(owner, projectId);
    expect(await onDisk()).toBe(start);
  });
});

describe('5. access', () => {
  it('answers 404 to an outsider in every service', async () => {
    const { id } = await createTask(owner, projectId, input());
    const file = await addAttachment(owner, id, { name: 'a.pdf', bytes: Buffer.from('%PDF-1.4') });
    const attempts = [
      () => getProject(outsider, projectId), () => updateProject(outsider, projectId, { name: 'x', description: null }), () => deleteProject(outsider, projectId),
      () => listMembers(outsider, projectId), () => addMember(outsider, projectId, 'outsider@contoh.id'), () => removeMember(outsider, projectId, 'member'),
      () => listTasks(outsider, projectId), () => createTask(outsider, projectId, input()), () => getTask(outsider, id), () => updateTask(outsider, id, { title: 'x' }),
      () => deleteTask(outsider, id), () => moveTask(outsider, id, { from: 'TODO', to: 'IN_PROGRESS' }),
      () => addAttachment(outsider, id, { name: 'a.pdf', bytes: Buffer.from('%PDF-1.4') }), () => readAttachment(outsider, file.id), () => deleteAttachment(outsider, file.id),
    ];
    for (const attempt of attempts) await expect(attempt(), attempt.toString()).rejects.toMatchObject({ status: 404 });
    expect(await listProjects(outsider)).toEqual([]);
    expect(await getTask(owner, id)).toMatchObject({ title: 'Task', status: 'TODO', fileCount: 1 });
  });

  it('gives a member 403 on owner actions', async () => {
    for (const attempt of [
      () => deleteProject(member, projectId), () => updateProject(member, projectId, { name: 'x', description: null }),
      () => addMember(member, projectId, 'outsider@contoh.id'), () => removeMember(member, projectId, 'member'),
    ]) await expect(attempt(), attempt.toString()).rejects.toMatchObject({ status: 403 });
  });

  it('gives everyone but admins 403 on user management', async () => {
    for (const attempt of [() => listUsers(owner), () => setRole(owner, 'owner', 'ADMIN'), () => deleteUser(owner, 'member')]) {
      await expect(attempt(), attempt.toString()).rejects.toMatchObject({ status: 403 });
    }
  });

  it('shows an admin every project, and lets a member see joined ones', async () => {
    await createProject(outsider, { name: 'Lain', description: null });
    expect(await listProjects(admin)).toHaveLength(2);
    expect((await listProjects(member)).map((p) => p.id)).toEqual([projectId]);
  });

  it('protects the last admin and owners of a project', async () => {
    await expect(setRole(admin, 'admin', 'MEMBER')).rejects.toMatchObject({ code: 'LAST_ADMIN' });
    await expect(deleteUser(admin, 'admin')).rejects.toMatchObject({ code: 'SELF' });
    await expect(deleteUser(admin, 'owner')).rejects.toMatchObject({ code: 'OWNS_PROJECT' });
    await createTask(owner, projectId, input());
    await deleteUser(admin, 'member');
    expect((await listTasks(owner, projectId))[0].assignee.id).toBe('owner');
  });
});
