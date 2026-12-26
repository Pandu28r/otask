'use client';

import { Icon } from '@/components/icon';
import { LogoMark } from '@/components/logo';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** The logo. On phones, inside a project, it makes room for the way back. */
export function HomeLink() {
  const path = usePathname();
  const inProject = path.startsWith('/projects/');
  // A task page puts its own way back here, to its project
  const inTask = path.includes('/tasks/');
  return (
    <>
      <Link href="/dashboard" className={`min-h-11 items-center gap-2.5 text-[20px] font-extrabold tracking-[-0.01em] lg:text-[22px] ${inProject ? 'hidden sm:flex' : 'flex'}`}>
        <LogoMark />
        Otask
      </Link>
      {inProject && !inTask && (
        <Link href="/dashboard" className="flex min-h-11 items-center gap-1 font-semibold text-muted-foreground sm:hidden">
          <Icon name="back" />Semua project
        </Link>
      )}
    </>
  );
}
