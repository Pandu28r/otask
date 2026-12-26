'use client';

import { Avatar } from '@/components/avatar';
import { FieldError } from '@/components/field';
import { FileIcon } from '@/components/file-icon';
import { statusColor } from '@/components/status-folder';
import { DueDate, Priority } from '@/components/task-info';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { api } from '@/lib/api-client';
import { formatSize } from '@/lib/files';
import { firstName } from '@/lib/names';
import type { TaskDetail } from '@/services/tasks';
import type { TaskStatus } from '@prisma/client';
import { useState } from 'react';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
  task: TaskDetail;
  status: TaskStatus;
  today: string;
  onDeleted: (text: string) => void;
};

/** Shows the task and the files that disappear with it (F-11). */
export function DeleteTaskDialog({ open, onOpenChange, onCloseAutoFocus, task, status, today, onDeleted }: Props) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const files = task.attachments;

  async function remove() {
    setError('');
    setBusy(true);
    const result = await api('DELETE', `/tasks/${task.id}`);
    if (result.ok) return onDeleted(files.length ? `Dihapus bersama ${files.length} file` : 'Dihapus');
    // Someone else already did it
    if (result.status === 404) return onDeleted('Sudah dihapus, atau kamu tidak punya akses lagi');
    setBusy(false);
    setError(result.message);
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (busy) return; setError(''); onOpenChange(next); }}>
      <DialogContent role="alertdialog" tab="Hapus permanen" tone="danger" titled onCloseAutoFocus={onCloseAutoFocus}>
        <DialogBody>
          <div>
            <DialogTitle>{files.length ? `Hapus task dan ${files.length} file ini?` : 'Hapus task ini?'}</DialogTitle>
            <DialogDescription>Setelah dihapus, tidak bisa dikembalikan.</DialogDescription>
          </div>
          <div className="rounded-lg p-2" style={{ background: statusColor(status) }}>
            <div className="flex flex-col gap-2.5 rounded-md bg-surface p-3.5">
              <strong className="text-[17px] leading-[1.35] break-words">{task.title}</strong>
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2 font-semibold text-ink"><Avatar name={task.assignee.name} size={26} />{firstName(task.assignee.name)}</span>
                <DueDate date={task.dueDate} today={today} done={status === 'DONE'} />
                <Priority priority={task.priority} />
              </div>
              {files.length > 0 && (
                <ul className="flex flex-col gap-2.5 border-t pt-3">
                  {files.slice(0, 3).map((file) => (
                    <li key={file.id} className="flex items-center gap-3">
                      <FileIcon name={file.originalName} />
                      <div className="min-w-0 leading-[1.35]"><strong className="block truncate">{file.originalName}</strong><span className="text-sm text-muted-foreground">{formatSize(file.sizeBytes)}</span></div>
                    </li>
                  ))}
                  {files.length > 3 && <li className="text-sm text-muted-foreground">dan {files.length - 3} file lainnya</li>}
                </ul>
              )}
            </div>
          </div>
          {error && <FieldError>{error}</FieldError>}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline" disabled={busy}>Batal</Button></DialogClose>
          <Button variant="destructive" pending={busy && 'Menghapus…'} onClick={remove}>{files.length ? 'Hapus task dan file' : 'Hapus task'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
