'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function ProjectsLink() {
  const current = usePathname() === '/dashboard';
  return (
    <Link href="/dashboard" aria-current={current ? 'page' : undefined} className="flex min-h-11 items-center px-3 font-semibold text-muted-foreground hover:text-foreground aria-[current=page]:font-bold aria-[current=page]:text-foreground">
      Semua project
    </Link>
  );
}
