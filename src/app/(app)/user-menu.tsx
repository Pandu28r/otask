'use client';

import { Avatar } from '@/components/avatar';
import { Icon } from '@/components/icon';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { authClient } from '@/lib/auth-client';
import Link from 'next/link';
import { useState } from 'react';

export function UserMenu({ name, email, isAdmin }: { name: string; email: string; isAdmin: boolean }) {
  const [state, setState] = useState<'idle' | 'leaving' | 'failed'>('idle');

  async function signOut() {
    setState('leaving');
    const { error } = await authClient.signOut().catch(() => ({ error: true }));
    // A full page load clears everything this user has seen from memory
    if (error) setState('failed');
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    else window.location.assign('/login');
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={`Menu akun ${name}`} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-1.5 font-semibold">
        <Avatar name={name} size={30} />
        <span className="hidden max-w-40 truncate sm:block">{name.split(' ')[0]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 max-w-[calc(100vw-24px)]">
        <div className="flex items-center gap-3 px-2 pb-3">
          <Avatar name={name} size={34} />
          <div className="min-w-0"><p className="truncate font-bold">{name}</p><p className="truncate text-sm text-muted-foreground">{email}</p></div>
        </div>
        <DropdownMenuSeparator className="mx-0 my-0 mb-1.5" />
        {isAdmin && <DropdownMenuItem asChild><Link href="/admin/users"><Icon name="shield" />Kelola user</Link></DropdownMenuItem>}
        <DropdownMenuItem asChild><Link href="/api-docs"><Icon name="file" />Dokumentasi API</Link></DropdownMenuItem>
        <DropdownMenuItem disabled={state === 'leaving'} onSelect={(event) => { event.preventDefault(); void signOut(); }}>
          <Icon name="logout" />{state === 'leaving' ? 'Keluar…' : 'Keluar'}
        </DropdownMenuItem>
        {state === 'failed' && <p role="alert" className="px-2 text-sm font-semibold text-destructive">Belum bisa keluar. Coba lagi.</p>}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
