'use client';

import { Icon } from '@/components/icon';
import { LogoMark } from '@/components/logo';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** The logo. On phones, inside a project or the user list, it makes room for the way back. */
export function HomeLink() {
  const path = usePathname();
  const inside = path.startsWith('/projects/') || path.startsWith('/admin/');
  // Pages below a project put their own way back here (BackLink)
  const ownLink = inside && !/^\/projects\/[^/]+$/.test(path);
  return (
    <>
      <Link href="/dashboard" className={`min-h-11 items-center gap-2.5 text-[20px] font-extrabold tracking-[-0.01em] lg:text-[22px] ${inside ? 'hidden sm:flex' : 'flex'}`}>
        <LogoMark />
        Otask
      </Link>
      {inside && !ownLink && (
        <Link href="/dashboard" className="flex min-h-11 items-center gap-1 font-semibold text-muted-foreground sm:hidden">
          <Icon name="back" />Semua project
        </Link>
      )}
    </>
  );
}
