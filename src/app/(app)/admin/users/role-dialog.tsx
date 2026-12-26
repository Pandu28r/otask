import { FieldError } from '@/components/field';
import { PersonLine } from '@/components/person';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { firstName } from '@/lib/names';
import type { UserRow } from '@/services/users';
import type { UserRole } from '@prisma/client';
import { useState } from 'react';

const RIGHTS = [
  { label: 'Lihat project', MEMBER: 'Yang diikuti', ADMIN: 'Semua' },
  { label: 'Hapus data', MEMBER: 'Di project-nya', ADMIN: 'Di semua project' },
  { label: 'Kelola user', MEMBER: 'Tidak bisa', ADMIN: 'Bisa' },
];

type Props = { user: UserRow; role: UserRole; isYou: boolean; onConfirm: () => Promise<string | undefined>; onClose: () => void; onCloseAutoFocus: (event: Event) => void };

/** Shows who it is and what changes for them (F-18). */
export function RoleDialog({ user, role, isYou, onConfirm, onClose, onCloseAutoFocus }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const newRole = role === 'ADMIN' ? 'Admin' : 'Member';
  const cell = 'border-b py-2.5 pr-2 text-left align-top leading-[1.35]';

  async function confirm() {
    setError('');
    setBusy(true);
    const message = await onConfirm();
    setBusy(false);
    if (message) setError(message);
    else onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <DialogContent role="alertdialog" tab="Role user" titled aria-describedby={undefined} onCloseAutoFocus={onCloseAutoFocus}>
        <DialogBody>
          <DialogTitle>{isYou ? `Jadikan dirimu ${newRole}?` : `Jadikan ${firstName(user.name)} ${newRole}?`}</DialogTitle>
          <PersonLine name={user.name} email={user.email} isYou={isYou} />
          <table className="w-full table-fixed border-separate border-spacing-0">
            <thead><tr><td className={`${cell} w-[30%]`} /><th scope="col" className={`${cell} w-[33%] font-semibold`}>Sekarang</th><th scope="col" className={`${cell} font-extrabold`}>Jadi {newRole}</th></tr></thead>
            <tbody>{RIGHTS.map((right) => <tr key={right.label}><th scope="row" className={`${cell} font-medium text-muted-foreground`}>{right.label}</th><td className={cell}>{right[user.role]}</td><td className={`${cell} font-bold`}>{right[role]}</td></tr>)}</tbody>
          </table>
          {error && <FieldError>{error}</FieldError>}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline" disabled={busy}>Batal</Button></DialogClose>
          <Button pending={busy && 'Menyimpan…'} onClick={confirm}>Jadikan {newRole}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
