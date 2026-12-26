import { db } from '@/lib/db';
import type { CurrentUser } from '@/lib/session';
import { getAttachmentFor, getProjectFor, getTaskFor, requireAdmin } from '@/services/access';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeProject, makeTask, makeUser, resetDb } from './helpers';

let admin: CurrentUser, owner: CurrentUser, member: CurrentUser, outsider: CurrentUser;
let projectId: string, taskId: string, fileId: string;

beforeAll(async () => {
  await resetDb();
  admin = await makeUser('admin', 'ADMIN');
  owner = await makeUser('owner');
  member = await makeUser('member');
  outsider = await makeUser('outsider');
  projectId = (await makeProject(owner, member)).id;
  taskId = (await makeTask(projectId, member)).id;
  fileId = (await db.attachment.create({ data: { taskId, originalName: 'a.pdf', storageKey: 'k', mimeType: 'application/pdf', sizeBytes: 1 } })).id;
});

describe('project access', () => {
  it('opens for admin, owner, and member', async () => {
    for (const user of [admin, owner, member]) await expect(getProjectFor(user, projectId)).resolves.toMatchObject({ id: projectId });
  });

  it('answers 404 to an outsider, for the project and everything in it', async () => {
    await expect(getProjectFor(outsider, projectId)).rejects.toMatchObject({ status: 404 });
    await expect(getProjectFor(outsider, projectId, 'owner')).rejects.toMatchObject({ status: 404 });
    await expect(getTaskFor(outsider, taskId)).rejects.toMatchObject({ status: 404 });
    await expect(getAttachmentFor(outsider, fileId)).rejects.toMatchObject({ status: 404 });
  });

  it('lets a member open tasks and files', async () => {
    await expect(getTaskFor(member, taskId)).resolves.toMatchObject({ task: { id: taskId } });
    await expect(getAttachmentFor(member, fileId)).resolves.toMatchObject({ attachment: { id: fileId } });
  });

  it('keeps owner actions for the owner and admin', async () => {
    await expect(getProjectFor(member, projectId, 'owner')).rejects.toMatchObject({ status: 403 });
    await expect(getProjectFor(owner, projectId, 'owner')).resolves.toMatchObject({ canManage: true, isMember: true });
    await expect(getProjectFor(admin, projectId, 'owner')).resolves.toMatchObject({ canManage: true, isMember: false });
  });

  it('answers 404 to an unknown or malformed id', async () => {
    for (const id of ['11111111-1111-4111-8111-111111111111', 'abc', "' or 1=1"]) {
      await expect(getProjectFor(admin, id)).rejects.toMatchObject({ status: 404 });
      await expect(getTaskFor(admin, id)).rejects.toMatchObject({ status: 404 });
      await expect(getAttachmentFor(admin, id)).rejects.toMatchObject({ status: 404 });
    }
  });

  it('keeps admin pages for admins', () => {
    expect(() => requireAdmin(admin)).not.toThrow();
    expect(() => requireAdmin(owner)).toThrow(expect.objectContaining({ status: 403 }));
  });
});
