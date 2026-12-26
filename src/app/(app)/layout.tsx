import { Toaster } from '@/components/toast';
import { requireUser } from '@/lib/session';
import type { ReactNode } from 'react';
import { HomeLink } from './home-link';
import { ProjectsLink } from './projects-link';
import { UserMenu } from './user-menu';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();

  return (
    <>
      <header className="flex min-h-14 items-center gap-7 border-b bg-surface px-3 lg:min-h-16 lg:px-8">
        <HomeLink />
        <nav aria-label="Menu utama" className="hidden flex-1 sm:flex"><ProjectsLink /></nav>
        <div className="ml-auto"><UserMenu name={user.name} email={user.email} isAdmin={user.role === 'ADMIN'} /></div>
      </header>
      <main className="px-3 py-4 lg:p-8">{children}</main>
      <Toaster />
    </>
  );
}
