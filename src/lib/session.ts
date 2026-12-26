import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { auth } from './auth';
import { db } from './db';

/**
 * The signed-in user, or null. The role is read from the database on every request,
 * so a role change works right away without signing in again.
 */
export const getUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  return db.user.findUnique({ where: { id: session.user.id }, select: { id: true, name: true, email: true, role: true } });
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;

/**
 * For pages. Call it in every page, not only in the layout: a layout does not run again
 * when the visitor moves between its pages.
 */
export async function requireUser(): Promise<CurrentUser> {
  return (await getUser()) ?? redirect('/login');
}
