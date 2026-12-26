'use client';

import { Avatar } from '@/components/avatar';
import { FieldError } from '@/components/field';
import { EmptyFolderIcon, FolderCount } from '@/components/status-folder';
import { showToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { api } from '@/lib/api-client';
import { firstName, listNames } from '@/lib/names';
import { STATUS_LABEL, STATUSES } from '@/lib/status';
import type { ProjectDetail } from '@/services/projects';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
  project: ProjectDetail;
  userId: string;
};

/** Shows what disappears: tasks per status, files, and who loses access (F-07). */
export function DeleteProjectDialog({ open, onOpenChange, onCloseAutoFocus, project, userId }: Props) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [leaving, startLeaving] = useTransition();
  const busy = deleting || leaving;

  const { taskCounts, fileCount } = project;
  const taskCount = taskCounts.TODO + taskCounts.IN_PROGRESS + taskCounts.DONE;
  const others = project.members.filter((member) => member.id !== userId);

  async function remove() {
    setError('');
    setDeleting(true);
    const result = await api('DELETE', `/projects/${project.id}`);
    setDeleting(false);
    if (!result.ok) return setError(result.message);
    showToast({ icon: <EmptyFolderIcon />, title: `${project.name} dihapus`, text: taskCount ? `Bersama ${taskCount} task${fileCount ? ` dan ${fileCount} file` : ''}` : 'Project ini belum punya task' });
    startLeaving(() => router.replace('/dashboard'));
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (busy) return; setError(''); onOpenChange(next); }}>
      <DialogContent role="alertdialog" tab="Hapus permanen" tone="danger" titled onCloseAutoFocus={onCloseAutoFocus}>
        <DialogBody>
          <div>
            <DialogTitle>Hapus {project.name}?</DialogTitle>
            <DialogDescription>
              {taskCount ? `${taskCount} task${fileCount ? ` dan ${fileCount} file` : ''} di dalamnya ikut hilang, dan tidak bisa dikembalikan.` : 'Project ini belum punya task. Setelah dihapus, tidak bisa dikembalikan.'}
            </DialogDescription>
          </div>
          {taskCount > 0 && (
            <ul className="grid grid-cols-4 gap-2 rounded-md bg-background px-1 pt-3.5 pb-3 text-[13px] font-semibold whitespace-nowrap">
              {STATUSES.map((status) => (
                <li key={status} className="flex flex-col items-center gap-1.5"><FolderCount status={status} count={taskCounts[status]} />{STATUS_LABEL[status]}</li>
              ))}
              <li className="flex flex-col items-center gap-1.5">
                <span className="relative flex h-15 items-end">
                  {/* eslint-disable-next-line @next/next/no-img-element -- small local SVG, nothing to optimize */}
                  <img src="/status/file-stack.svg" alt="" width={52} height={60} />
                  <span className="absolute top-5.75 right-1.25 left-2.25 text-center text-[26px] leading-none font-extrabold tabular-nums">{fileCount}</span>
                </span>
                File
              </li>
            </ul>
          )}
          {others.length > 0 && (
            <div className="flex items-center gap-2.5 text-sm leading-[1.4]">
              <span className="flex gap-0.75">{others.slice(0, 3).map((member) => <Avatar key={member.id} name={member.name} size={28} />)}</span>
              <span className="min-w-0 flex-1 break-words">{listNames(others.map((member) => firstName(member.name)))} ikut kehilangan akses</span>
            </div>
          )}
          {error && <FieldError>{error}</FieldError>}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline" disabled={busy}>Batal</Button></DialogClose>
          <Button variant="destructive" pending={busy && 'Menghapus…'} onClick={remove}>Hapus project</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
