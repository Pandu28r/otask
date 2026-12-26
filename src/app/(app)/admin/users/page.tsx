import { BackLink } from '@/components/back-link';
import { requireUser } from '@/lib/session';
import { listUsers } from '@/services/users';
import { notFound } from 'next/navigation';
import { UserList } from './user-list';

export const metadata = { title: 'Kelola user' };

/** For admins only. The service refuses anyone else too, this just shows them a page instead of an error. */
export default async function UsersPage() {
  const user = await requireUser();
  if (user.role !== 'ADMIN') notFound();
  const users = await listUsers(user);
  return (
    <div className="flex flex-col gap-2 sm:gap-4">
      <BackLink href="/dashboard">Semua project</BackLink>
      <UserList users={users} userId={user.id} />
    </div>
  );
}
