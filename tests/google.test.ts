import { db } from '@/lib/db';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { resetDb } from './helpers';

// F-03 and B-10, with Google's token endpoint replaced. Nothing here reaches Google.
const BASE = 'http://localhost:3000';
type Profile = { sub: string; email: string; name: string; email_verified: boolean };
let handler: (request: Request) => Promise<Response>;

beforeAll(async () => {
  vi.stubEnv('GOOGLE_CLIENT_ID', 'test-id');
  vi.stubEnv('GOOGLE_CLIENT_SECRET', 'test-secret');
  vi.stubEnv('BETTER_AUTH_URL', BASE);
  vi.stubEnv('BETTER_AUTH_SECRET', 'only-for-tests-only-for-tests-only-for-tests');
  handler = (await import('@/lib/auth')).auth.handler;
});
beforeEach(resetDb);
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const post = (path: string, body: object) =>
  handler(new Request(`${BASE}/api/auth${path}`, { method: 'POST', headers: { 'content-type': 'application/json', origin: BASE }, body: JSON.stringify(body) }));
const cookies = (response: Response) => response.headers.getSetCookie().map((cookie) => cookie.split(';')[0]).join('; ');

async function start() {
  const response = await post('/sign-in/social', { provider: 'google', callbackURL: '/dashboard', errorCallbackURL: '/login' });
  const url = new URL((await response.json()).url);
  return { url, state: url.searchParams.get('state')!, cookie: cookies(response) };
}

async function signInAs(profile: Profile) {
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ access_token: 'plain-token', token_type: 'Bearer', expires_in: 3600, scope: 'openid', id_token: `${part({ alg: 'RS256' })}.${part(profile)}.x` })));
  const { state, cookie } = await start();
  return handler(new Request(`${BASE}/api/auth/callback/google?code=abc&state=${state}`, { headers: { cookie } }));
}

const budi: Profile = { sub: '111', email: 'Budi@Contoh.id', name: 'Budi Santoso', email_verified: true };
const goesTo = (response: Response) => { const url = new URL(response.headers.get('location')!, BASE); return url.pathname + url.search; };

it('sends the visitor to Google with our callback address', async () => {
  const { url } = await start();
  expect(url.host).toBe('accounts.google.com');
  expect(url.searchParams.get('redirect_uri')).toBe(`${BASE}/api/auth/callback/google`);
  expect(url.searchParams.get('prompt')).toBe('select_account');
});

it('makes a Member for a new email, and finds the same account next time', async () => {
  const first = await signInAs(budi);
  expect(goesTo(first)).toBe('/dashboard');
  expect(cookies(first)).toContain('session_token');
  await signInAs(budi);
  const users = await db.user.findMany({ include: { accounts: true } });
  expect(users).toMatchObject([{ email: 'budi@contoh.id', name: 'Budi Santoso', role: 'MEMBER', accounts: [{ providerId: 'google' }] }]);
  expect(users[0].accounts[0].accessToken).not.toContain('plain-token');
});

it('refuses the email of a password account, and leaves that account alone', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect((await post('/sign-up/email', { name: 'Budi', email: 'budi@contoh.id', password: 'rahasia-123' })).status).toBe(200);
  const sessions = await db.session.count();
  const response = await signInAs(budi);
  expect(goesTo(response)).toBe('/login?error=account_not_linked');
  expect(cookies(response)).not.toContain('session_token=');
  expect(await db.session.count()).toBe(sessions);
  expect(await db.account.findMany({ select: { providerId: true } })).toEqual([{ providerId: 'credential' }]);
});

it('returns to our login page when the visitor cancels or the state is wrong', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const { state, cookie } = await start();
  const callback = (query: string) => handler(new Request(`${BASE}/api/auth/callback/google?${query}`, { headers: { cookie } }));
  expect(goesTo(await callback(`error=access_denied&state=${state}`))).toBe('/login?error=access_denied');
  expect(goesTo(await callback('code=abc&state=forged'))).toMatch(/^\/login\?error=/);
  expect(await db.user.count()).toBe(0);
});

it('limits what sign-up stores when our form is skipped', async () => {
  const signUp = (extra: object) => post('/sign-up/email', { name: 'x'.repeat(1000), email: 'eve@contoh.id', password: 'rahasia-123', ...extra });
  expect((await signUp({ email: `${'a'.repeat(250)}@contoh.id` })).status).toBe(400);
  expect((await signUp({ image: 'x'.repeat(1000) })).status).toBe(200);
  expect(await db.user.findMany({ select: { name: true, image: true, role: true } })).toEqual([{ name: 'x'.repeat(100), image: null, role: 'MEMBER' }]);
  expect((await post('/update-user', { name: 'x'.repeat(1000) })).status).toBe(404);
});

it('repairs an empty or misleading name when our form is skipped', async () => {
  const signUp = (name: string, email: string) => post('/sign-up/email', { name, email, password: 'rahasia-123' });
  await signUp('   ', 'kosong@contoh.id');
  await signUp('\u200b', 'samar@contoh.id');
  await signUp('Andi\n\u202eAdmin', 'balik@contoh.id');
  expect((await db.user.findMany({ orderBy: { email: 'asc' }, select: { name: true } })).map((u) => u.name)).toEqual(['Andi  Admin', 'kosong', 'samar']);
});

it('refuses a big body before Better Auth reads it', async () => {
  const { POST } = await import('@/app/api/auth/[...all]/route');
  const send = (password: string) => POST(new Request(`${BASE}/api/auth/sign-in/email`, { method: 'POST', headers: { 'content-type': 'application/json', origin: BASE }, body: JSON.stringify({ email: 'a@contoh.id', password }) }));
  expect((await send('x'.repeat(64 * 1024))).status).toBe(413);
  expect((await send('salah-salah')).status).toBe(401);
});
