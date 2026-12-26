import { Avatar } from '@/components/avatar';
import { FieldError } from '@/components/field';
import { PersonLine } from '@/components/person';
import { showToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Arrow } from '@/components/status-folder';
import { api } from '@/lib/api-client';
import { firstName } from '@/lib/names';
import type { UserRow } from '@/services/users';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Props = { user: UserRow; userId: string; onClose: () => void; onCloseAutoFocus: (event: Event) => void };

/** Shows how many tasks go to whom (F-19). */
export function DeleteUserDialog({ user, userId, onClose, onCloseAutoFocus }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const name = firstName(user.name);
  const taskCount = user.heldTasks.reduce((sum, held) => sum + held.count, 0);

  async function remove() {
    setError('');
    setBusy(true);
    const result = await api('DELETE', `/admin/users/${user.id}`);
    setBusy(false);
    router.refresh();
    // 404: someone else already did it
    if (!result.ok && result.status !== 404) return setError(result.message);
    onClose();
    showToast({ icon: <Avatar name={user.name} size={34} />, title: `Akun ${user.name} dihapus`, text: taskCount ? `${taskCount} task-nya pindah ke owner project` : 'Tidak ada task yang pindah' });
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <DialogContent role="alertdialog" tab="Hapus permanen" tone="danger" titled onCloseAutoFocus={onCloseAutoFocus}>
        <DialogBody>
          <div>
            <DialogTitle>Hapus akun {name}?</DialogTitle>
            <DialogDescription>Akunnya tidak bisa dikembalikan. {taskCount ? `${taskCount} task miliknya tetap ada dan pindah ke owner project.` : 'Tidak ada task yang dia pegang.'}</DialogDescription>
          </div>
          <PersonLine name={user.name} email={user.email} ring="leaving" />
          {taskCount > 0 && (
            <ul className="flex flex-col gap-1.5 text-sm">
              {user.heldTasks.map(({ project, count }) => (
                <li key={project.id} className="flex min-h-14 items-center gap-2.5 rounded-md border border-input px-3 py-1.5">
                  <div className="min-w-0 flex-1 leading-[1.35]"><strong className="block break-words">{project.name}</strong><span className="text-muted-foreground">{count} task</span></div>
                  <Arrow /><span className="sr-only">pindah ke</span>
                  <span className="flex min-w-19 items-center gap-2 font-bold"><Avatar name={project.owner.name} size={28} />{project.owner.id === userId ? 'Kamu' : firstName(project.owner.name)}</span>
                </li>
              ))}
            </ul>
          )}
          {error && <FieldError>{error}</FieldError>}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline" disabled={busy}>Batal</Button></DialogClose>
          <Button variant="destructive" pending={busy && 'Menghapus…'} onClick={remove}>Hapus akun {name}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
