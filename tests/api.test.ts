import { readBody, route } from '@/lib/api';
import { todayWib } from '@/lib/dates';
import { db } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { getUser } from '@/lib/session';
import { registerSchema } from '@/schemas/auth';
import { createProjectSchema } from '@/schemas/project';
import { createTaskSchema, updateTaskSchema } from '@/schemas/task';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeUser, resetDb } from './helpers';

vi.mock('@/lib/session', () => ({ getUser: vi.fn() }));
const user = { id: 'u', name: 'U', email: 'u@contoh.id', role: 'MEMBER' as const };
const call = async (handler: Parameters<typeof route>[0], body?: string) => {
  const response = await route(handler)(new Request('http://x', { method: 'POST', body }), { params: Promise.resolve({}) });
  return { status: response.status, body: response.status === 204 ? null : await response.json() };
};

beforeEach(() => { vi.mocked(getUser).mockResolvedValue(user); });

describe('route wrapper', () => {
  it('answers 401 without a session and never runs the handler', async () => {
    vi.mocked(getUser).mockResolvedValue(null);
    const handler = vi.fn();
    expect(await call(handler)).toMatchObject({ status: 401, body: { error: { code: 'UNAUTHENTICATED' } } });
    expect(handler).not.toHaveBeenCalled();
  });

  it('sends data as JSON, and 204 when there is none', async () => {
    expect(await call(async () => ({ ok: 1 }))).toEqual({ status: 200, body: { ok: 1 } });
    expect(await call(async () => undefined)).toEqual({ status: 204, body: null });
  });

  it('passes AppError through', async () => {
    expect(await call(async () => { throw new AppError(409, 'X', 'Pesan'); })).toEqual({ status: 409, body: { error: { code: 'X', message: 'Pesan' } } });
  });

  it('lists wrong fields, and refuses broken JSON', async () => {
    const save = ({ request }: { request: Request }) => readBody(request, createProjectSchema);
    expect(await call(save, '{"name":"  "}')).toMatchObject({ status: 422, body: { error: { fields: { name: 'Isi nama project dulu' } } } });
    expect(await call(save, '{oops')).toMatchObject({ status: 422, body: { error: { code: 'INVALID_INPUT' } } });
  });

  it('refuses a body over 64 KB, and survives very deep JSON', async () => {
    const save = ({ request }: { request: Request }) => readBody(request, createProjectSchema);
    expect(await call(save, JSON.stringify({ name: 'P', junk: 'x'.repeat(64 * 1024) }))).toMatchObject({ status: 413, body: { error: { code: 'BODY_TOO_BIG' } } });
    expect((await call(save, '['.repeat(30_000) + ']'.repeat(30_000))).status).toBe(422);
    expect((await call(save, JSON.stringify({ name: 'P', description: '\u{1F600}'.repeat(2500) }))).status).toBe(200);
  });

  it('refuses the character PostgreSQL cannot store, but not the text that looks like it', async () => {
    const save = ({ request }: { request: Request }) => readBody(request, createProjectSchema);
    expect((await call(save, JSON.stringify({ name: 'a\0b' }))).status).toBe(422);
    expect(await call(save, JSON.stringify({ name: 'a\\u0000b' }))).toMatchObject({ status: 200, body: { name: 'a\\u0000b' } });
    const handler = vi.fn();
    const response = await route(handler)(new Request('http://x'), { params: Promise.resolve({ id: 'a\0b' }) as never });
    expect(response.status).toBe(404);
    expect(handler).not.toHaveBeenCalled();
  });

  it('refuses changes sent by a page of another site or port', async () => {
    vi.stubEnv('BETTER_AUTH_URL', 'https://otask.contoh.id');
    const send = async (method: string, origin?: string) =>
      (await route(async () => undefined)(new Request('http://localhost:3000/api', { method, headers: { host: 'localhost:3000', ...(origin && { origin }) } }), { params: Promise.resolve({}) })).status;
    for (const origin of ['https://jahat.example', 'http://localhost:8080', 'null']) {
      for (const method of ['POST', 'PATCH', 'DELETE']) expect(await send(method, origin)).toBe(403);
    }
    for (const origin of ['http://localhost:3000', 'https://otask.contoh.id', undefined]) expect(await send('POST', origin)).toBe(204);
    vi.unstubAllEnvs();
  });

  it('hides details of unexpected errors', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const result = await call(async () => { throw new Error('password=rahasia'); });
    expect(result.status).toBe(500);
    expect(JSON.stringify(result.body)).not.toContain('rahasia');
    expect(log).toHaveBeenCalledOnce();
    log.mockRestore();
  });

  it('maps real Prisma errors', async () => {
    await resetDb();
    await makeUser('a');
    expect((await call(() => makeUser('a'))).status).toBe(409);
    expect((await call(() => db.user.delete({ where: { id: 'none' } }))).status).toBe(404);
    expect((await call(() => db.project.create({ data: { name: 'P', ownerId: 'none' } }))).status).toBe(422);
  });
});

describe('schemas', () => {
  const task = { title: ' T ', description: 'D', assigneeId: 'a', dueDate: '2026-12-30', priority: 'LOW' };

  it('refuses status in the task forms', () => {
    expect(createTaskSchema.parse(task).title).toBe('T');
    expect(createTaskSchema.safeParse({ ...task, status: 'DONE' }).success).toBe(false);
    expect(updateTaskSchema.safeParse({ status: 'DONE' }).success).toBe(false);
    expect(updateTaskSchema.parse({ title: 'Baru' })).toEqual({ title: 'Baru' });
  });

  it('requires all five task fields and a real date', () => {
    expect(createTaskSchema.safeParse({}).error?.issues.map((i) => i.path[0])).toEqual(['title', 'description', 'assigneeId', 'dueDate', 'priority']);
    expect(createTaskSchema.safeParse({ ...task, dueDate: '2026-02-30' }).success).toBe(false);
  });

  it('gives one clear message per wrong field', () => {
    const messages = (input: object) => registerSchema.safeParse(input).error?.issues.map((i) => i.message);
    expect(messages({ name: '', email: '', password: '' })).toEqual(['Isi nama dulu', 'Isi email dulu', 'Isi password dulu']);
    expect(messages({ name: 'A', email: 'budi', password: '1234567' })).toEqual(['Tulis email lengkap, misalnya nama@contoh.id', 'Password minimal 8 karakter']);
    expect(registerSchema.parse({ name: 'A', email: ' Budi@Contoh.ID ', password: '12345678' }).email).toBe('budi@contoh.id');
  });

  it('limits the length of every free text', () => {
    const at = (n: number) => 'x'.repeat(n);
    expect(createTaskSchema.safeParse({ ...task, description: at(5000) }).success).toBe(true);
    expect(createTaskSchema.safeParse({ ...task, description: at(5001) }).error?.issues[0].message).toBe('Deskripsi maksimal 5.000 karakter');
    expect(updateTaskSchema.safeParse({ description: at(5001) }).success).toBe(false);
    expect(createProjectSchema.safeParse({ name: 'P', description: at(5001) }).success).toBe(false);
    expect(createProjectSchema.parse({ name: 'P', description: ' ' })).toEqual({ name: 'P', description: null });
    expect(registerSchema.safeParse({ name: at(101), email: 'a@contoh.id', password: '12345678' }).error?.issues[0].message).toBe('Nama maksimal 100 karakter');
  });

  it('refuses text that only looks empty', () => {
    const invisible = '\u200b\u2060 \u3164';
    for (const field of ['title', 'description']) expect(createTaskSchema.safeParse({ ...task, [field]: invisible }).success).toBe(false);
    expect(createProjectSchema.safeParse({ name: invisible }).success).toBe(false);
    expect(createProjectSchema.parse({ name: 'P', description: invisible }).description).toBeNull();
    expect(registerSchema.safeParse({ name: invisible, email: 'a@contoh.id', password: '12345678' }).success).toBe(false);
    expect(createTaskSchema.parse({ ...task, title: '\u{1F468}\u200d\u{1F469}\u200d\u{1F467}' }).title).toBe('\u{1F468}\u200d\u{1F469}\u200d\u{1F467}');
  });

  it('uses the WIB date, also when UTC is still on the day before', () => {
    expect(todayWib(new Date('2026-12-26T16:59:59Z'))).toBe('2026-12-26');
    expect(todayWib(new Date('2026-12-26T17:00:00Z'))).toBe('2026-12-27');
  });
});
