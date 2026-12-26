'use client';

import { Avatar } from '@/components/avatar';
import { FieldError } from '@/components/field';
import { PeopleFolder, PersonLine } from '@/components/person';
import { showToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api } from '@/lib/api-client';
import type { UserRow } from '@/services/users';
import type { UserRole } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { DeleteUserDialog } from './delete-user';
import { RoleDialog } from './role-dialog';

export const ROLE_LABEL: Record<UserRole, string> = { ADMIN: 'Admin', MEMBER: 'Member' };

export function UserList({ users, userId }: { users: UserRow[]; userId: string }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<{ kind: 'delete'; user: UserRow } | { kind: 'role'; user: UserRow; role: UserRole } | null>(null);
  const [sending, setSending] = useState<string | null>(null);
  const [failed, setFailed] = useState<{ id: string; message: string } | null>(null);
  const [refreshing, startRefresh] = useTransition();
  const opener = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const adminCount = users.filter((user) => user.role === 'ADMIN').length;
  const busy = Boolean(sending) || refreshing;

  /** Resolves to an error message, or nothing when it worked. */
  async function setRole(user: UserRow, role: UserRole) {
    setFailed(null);
    setSending(user.id);
    const result = await api('PATCH', `/admin/users/${user.id}/role`, { role });
    setSending(null);
    if (!result.ok) {
      startRefresh(() => router.refresh());
      return result.message;
    }
    showToast({ icon: <Avatar name={user.name} size={34} />, title: `${user.name} sekarang ${ROLE_LABEL[role]}`, text: 'Langsung berlaku, tanpa perlu masuk ulang' });
    // No longer allowed to see this page
    if (user.id === userId && role !== 'ADMIN') router.replace('/dashboard');
    startRefresh(() => router.refresh());
  }

  async function pickRole(user: UserRow, role: UserRole) {
    // More rights, or losing your own, is asked first
    if (role === 'ADMIN' || user.id === userId) return setDialog({ kind: 'role', user, role });
    const message = await setRole(user, role);
    if (message) setFailed({ id: user.id, message });
  }

  const close = () => setDialog(null);
  const focusBack = (event: Event) => { event.preventDefault(); (opener.current?.isConnected ? opener.current : list.current)?.focus(); };

  return (
    <PeopleFolder title="Kelola user" count={users.length}>
      <div aria-hidden="true" className="hidden grid-cols-[minmax(0,1fr)_280px_150px_190px] gap-5 border-b px-7 pt-4 pb-2.5 text-sm text-muted-foreground lg:grid"><span>User</span><span>Role</span><span>Project miliknya</span><span className="text-right">Hapus akun</span></div>
      <ul ref={list} tabIndex={-1} aria-label="Daftar user" className="outline-none">
        {users.map((user) => {
          const isYou = user.id === userId;
          const owned = user.ownedProjects.length;
          return (
            <li key={user.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 border-b px-4 py-3.5 last:border-b-0 lg:min-h-19.75 lg:grid-cols-[minmax(0,1fr)_280px_150px_190px] lg:gap-5 lg:px-7">
              <div className="max-lg:col-span-2"><PersonLine name={user.name} email={user.email} isYou={isYou} /></div>
              <div className="min-w-0 max-lg:pl-13">
                {user.role === 'ADMIN' && adminCount === 1 ? (
                  <div className="leading-[1.35]"><strong className="block">Admin</strong><span className="text-sm text-muted-foreground">Admin terakhir, tidak bisa diturunkan</span></div>
                ) : (
                  <Select value={user.role} disabled={busy} onValueChange={(role) => pickRole(user, role as UserRole)}>
                    <SelectTrigger aria-label={`Role ${user.name}`} className="min-h-11 w-full lg:w-37.5" onFocus={(e) => { opener.current = e.currentTarget; }}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MEMBER">Member</SelectItem>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                {failed?.id === user.id && <div className="mt-1.5"><FieldError>{failed.message}</FieldError></div>}
              </div>
              <span className="font-semibold max-lg:hidden">{owned ? `${owned} project` : 'Tidak ada'}</span>
              <div className="justify-self-end text-right text-sm font-medium text-muted-foreground">
                {isYou ? 'Akunmu sendiri' : owned ? <><span className="max-lg:hidden">Masih punya project</span><span className="lg:hidden">Punya {owned} project</span></> : (
                  // The refresh brings the newest task counts into the popup
                  <Button variant="outline" aria-label={`Hapus akun ${user.name}`} disabled={busy} onClick={(e) => { opener.current = e.currentTarget; setDialog({ kind: 'delete', user }); router.refresh(); }}>Hapus</Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {dialog?.kind === 'role' && <RoleDialog user={dialog.user} role={dialog.role} isYou={dialog.user.id === userId} onConfirm={() => setRole(dialog.user, dialog.role)} onClose={close} onCloseAutoFocus={focusBack} />}
      {dialog?.kind === 'delete' && <DeleteUserDialog user={users.find((user) => user.id === dialog.user.id) ?? dialog.user} userId={userId} onClose={close} onCloseAutoFocus={focusBack} />}
    </PeopleFolder>
  );
}
