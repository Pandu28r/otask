'use client';

import { Avatar } from '@/components/avatar';
import { FieldError } from '@/components/field';
import { FileIcon } from '@/components/file-icon';
import { FilePicker } from '@/components/file-picker';
import { Icon } from '@/components/icon';
import { FolderIcon } from '@/components/status-folder';
import { showToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { api, uploadFile } from '@/lib/api-client';
import { dateWib } from '@/lib/dates';
import { formatDate } from '@/lib/due';
import { checkFile, formatSize } from '@/lib/files';
import { firstName } from '@/lib/names';
import type { TaskDetail } from '@/services/tasks';
import type { TaskStatus } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

type Attachment = TaskDetail['attachments'][number];
type Upload = { key: number; file: File; percent: number; error?: string; canRetry?: boolean };

export function Attachments({ task, status }: { task: TaskDetail; status: TaskStatus }) {
  const router = useRouter();
  const nextKey = useRef(0);
  const stops = useRef(new Map<number, () => void>());
  const heading = useRef<HTMLHeadingElement>(null);
  const [files, setFiles] = useState(task.attachments);
  const [seen, setSeen] = useState(task.attachments);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dragging, setDragging] = useState(false);
  const [deleting, setDeleting] = useState<Attachment | null>(null);

  // Fresh data from the server wins
  if (seen !== task.attachments) {
    setSeen(task.attachments);
    setFiles(task.attachments);
  }

  const change = (key: number, update: Partial<Upload>) => setUploads((all) => all.map((u) => (u.key === key ? { ...u, ...update } : u)));
  const drop = (key: number) => setUploads((all) => all.filter((u) => u.key !== key));

  async function send(key: number, file: File) {
    change(key, { percent: 0, error: undefined });
    const { result, stop } = uploadFile<Attachment>(`/tasks/${task.id}/attachments`, file, (percent) => change(key, { percent }));
    stops.current.set(key, stop);
    const answer = await result;
    // Not there anymore: the user cancelled, and the refresh shows what the server has
    if (!stops.current.delete(key)) return router.refresh();
    if (!answer.ok) return change(key, { error: answer.message, canRetry: answer.status === 0 || answer.status >= 500 });
    drop(key);
    setFiles((all) => [answer.data, ...all]);
    showToast({ icon: <FileIcon name={answer.data.originalName} />, title: answer.data.originalName, text: `Terlampir di ${task.title}` });
    router.refresh();
  }

  function add(picked: File[]) {
    const added = picked.map((file) => ({ key: nextKey.current++, file, percent: 0, error: checkFile(file) }));
    setUploads((all) => [...added, ...all]);
    for (const { key, file, error } of added) if (!error) send(key, file);
  }

  function cancel(key: number) {
    const stop = stops.current.get(key);
    stops.current.delete(key);
    stop?.();
    drop(key);
    heading.current?.focus();
  }

  function removed(file: Attachment) {
    setDeleting(null);
    setFiles((all) => all.filter((other) => other.id !== file.id));
    showToast({ icon: <Icon name="trash" size={24} />, title: `${file.originalName} dihapus`, text: `Dari ${task.title}` });
    router.refresh();
  }

  return (
    <section
      aria-labelledby="attachments"
      className="flex min-w-0 flex-col gap-3 p-4 lg:p-8 lg:pt-0"
      onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setDragging(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false); }}
      onDrop={(e) => { e.preventDefault(); setDragging(false); add(Array.from(e.dataTransfer.files)); }}
    >
      <h2 ref={heading} tabIndex={-1} id="attachments" className="self-start text-[17px] font-extrabold">Lampiran <span className="font-medium tabular-nums">{files.length}</span></h2>
      {uploads.length + files.length > 0 && (
        <ul className="border-b">
          {uploads.map(({ key, file, percent, error, canRetry }) => (
            <li key={`upload-${key}`} className="flex min-h-14.5 items-center gap-3 border-t py-2 lg:min-h-15.5">
              <FileIcon name={file.name} />
              <div className="min-w-0 flex-1 leading-[1.35]">
                <span className="block truncate font-semibold">{file.name}</span>
                {error ? <span role="alert" className="text-sm font-semibold text-destructive">{error}</span> : (
                  <span className="flex items-center gap-2.5 text-sm text-muted-foreground">
                    <span role="progressbar" aria-label={`Mengunggah ${file.name}`} aria-valuenow={percent} className="h-1.5 flex-1 overflow-hidden rounded-[3px] bg-border"><span className="block h-full rounded-[3px] bg-ink" style={{ width: `${percent}%` }} /></span>
                    <span className="w-10 text-right tabular-nums">{percent}%</span>
                  </span>
                )}
              </div>
              {canRetry && error && <Button variant="outline" className="px-3 text-sm" aria-label={`Unggah lagi ${file.name}`} onClick={() => send(key, file)}>Unggah lagi</Button>}
              <Button variant="ghost" size="icon" aria-label={`${error ? 'Tutup pesan' : 'Batalkan unggahan'} ${file.name}`} onClick={() => cancel(key)}><Icon name="close" /></Button>
            </li>
          ))}
          {files.map((file) => (
            <li key={file.id} className="flex min-h-14.5 items-center gap-3 border-t py-2 lg:min-h-15.5">
              <FileIcon name={file.originalName} />
              <div className="min-w-0 flex-1 leading-[1.35]">
                <span className="block truncate font-semibold" title={file.originalName}>{file.originalName}</span>
                <span className="text-sm text-muted-foreground">
                  {formatSize(file.sizeBytes)}{file.uploadedBy && <>, <span className="max-sm:hidden">diunggah </span>{firstName(file.uploadedBy.name)}</>}<span className="max-sm:hidden">, {formatDate(dateWib(file.createdAt))}</span>
                </span>
              </div>
              <div className="flex sm:gap-3">
                <Button asChild variant="ghost" size="icon"><a href={`/api/attachments/${file.id}/download`} download aria-label={`Unduh ${file.originalName}`}><Icon name="download" /></a></Button>
                <Button variant="ghost" size="icon" aria-label={`Hapus ${file.originalName}`} onClick={() => setDeleting(file)}><Icon name="trash" /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className={`rounded-md border-2 border-dashed ${dragging ? 'border-ink bg-muted' : 'border-input'}`}>
        <FilePicker onPick={add}><span className="max-lg:hidden">atau tarik ke sini. </span>PDF, PNG, JPG, atau DOCX, maks. 2 MB per file</FilePicker>
      </div>

      {deleting && <DeleteFileDialog file={deleting} task={task} status={status} onClose={() => setDeleting(null)} onDeleted={() => removed(deleting)} onCloseAutoFocus={(e) => { e.preventDefault(); (document.querySelector<HTMLElement>(`[aria-label="${CSS.escape(`Hapus ${deleting.originalName}`)}"]`) ?? heading.current)?.focus(); }} />}
    </section>
  );
}

type DeleteProps = { file: Attachment; task: TaskDetail; status: TaskStatus; onClose: () => void; onDeleted: () => void; onCloseAutoFocus: (event: Event) => void };

function DeleteFileDialog({ file, task, status, onClose, onDeleted, onCloseAutoFocus }: DeleteProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function remove() {
    setError('');
    setBusy(true);
    const result = await api('DELETE', `/attachments/${file.id}`);
    setBusy(false);
    // 404: someone else already did it
    if (result.ok || result.status === 404) onDeleted();
    else setError(result.message);
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <DialogContent role="alertdialog" tab="Hapus permanen" tone="danger" titled onCloseAutoFocus={onCloseAutoFocus}>
        <DialogBody>
          <div>
            <DialogTitle>Hapus file ini?</DialogTitle>
            <DialogDescription>Hilang untuk semua anggota, dan tidak bisa dikembalikan.</DialogDescription>
          </div>
          <div className="flex flex-col gap-3.5 rounded-md bg-background p-4">
            <div className="flex items-center gap-3.5">
              <FileIcon name={file.originalName} />
              <div className="min-w-0 leading-[1.4]"><strong className="block text-base break-words">{file.originalName}</strong><span className="text-sm text-muted-foreground">{formatSize(file.sizeBytes)}</span></div>
            </div>
            <div className="flex flex-col gap-2.5 text-sm">
              <span className="flex items-center gap-3.5"><span className="flex w-8 shrink-0 justify-center"><Avatar name={file.uploadedBy?.name ?? '?'} size={26} /></span>Diunggah {file.uploadedBy ? firstName(file.uploadedBy.name) : 'akun yang sudah dihapus'}, {formatDate(dateWib(file.createdAt))}</span>
              <span className="flex items-center gap-3.5"><span className="flex w-8 shrink-0 justify-center"><FolderIcon status={status} width={28} /></span><span className="min-w-0 break-words">Lampiran di {task.title}</span></span>
            </div>
          </div>
          {error && <FieldError>{error}</FieldError>}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline" disabled={busy}>Batal</Button></DialogClose>
          <Button variant="destructive" pending={busy && 'Menghapus…'} onClick={remove}>Hapus file</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
