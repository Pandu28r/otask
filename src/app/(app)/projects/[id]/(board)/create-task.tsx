'use client';

import { FieldError } from '@/components/field';
import { FileIcon } from '@/components/file-icon';
import { Icon } from '@/components/icon';
import { FolderIcon } from '@/components/status-folder';
import { focusFirstError, TaskFields, type Person, type TaskErrors, type TaskValues } from '@/components/task-fields';
import { showToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { api } from '@/lib/api-client';
import { fieldErrors } from '@/lib/field-errors';
import { ACCEPTED_FILES, checkFile, formatSize } from '@/lib/files';
import { createTaskSchema } from '@/schemas/task';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';

type Props = { projectId: string; members: Person[]; userId: string; today: string };
type Picked = { key: number; file: File; error?: string; canRetry?: boolean };

export function CreateTask({ className, ...form }: Props & { className?: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button ref={button} className={className} onClick={() => setOpen(true)}><Icon name="plus" size={18} />Buat task</Button>
      {/* Mounted only while open, so every new form starts empty */}
      {open && <CreateTaskDialog {...form} onClose={() => setOpen(false)} onCloseAutoFocus={(e) => { e.preventDefault(); button.current?.focus(); }} />}
    </>
  );
}

const EMPTY: TaskValues = { title: '', description: '', assigneeId: '', dueDate: '', priority: '' };

function CreateTaskDialog({ projectId, members, userId, today, onClose, onCloseAutoFocus }: Props & { onClose: () => void; onCloseAutoFocus: (event: Event) => void }) {
  const router = useRouter();
  const nextKey = useRef(0);
  const keepButton = useRef<HTMLButtonElement>(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<TaskErrors & { form?: string }>({});
  const [files, setFiles] = useState<Picked[]>([]);
  const [busy, setBusy] = useState<string | false>(false);
  const [asking, setAsking] = useState(false);
  /** Set when the task is saved but a file is not. From then on the form only handles files. */
  const [createdId, setCreatedId] = useState<string | null>(null);

  const dirty = files.length > 0 || Object.values(values).some((value) => value.trim() !== '');

  function requestClose() {
    if (busy) return;
    if (createdId) return finish();
    if (dirty) setAsking(true);
    else onClose();
  }

  function finish() {
    onClose();
    router.refresh();
    showToast({ icon: <FolderIcon status="TODO" />, title: values.title.trim(), text: 'Masuk ke To Do' });
  }

  function addFiles(list: FileList) {
    setFiles([...files, ...Array.from(list, (file) => ({ key: nextKey.current++, file, error: checkFile(file) }))]);
  }

  /** One by one: a failed file never costs the others. */
  async function upload(taskId: string) {
    setBusy('Mengunggah file…');
    const failed: Picked[] = [];
    for (const picked of files) {
      const body = new FormData();
      body.append('file', picked.file);
      const result = await api('POST', `/tasks/${taskId}/attachments`, body);
      if (!result.ok) failed.push({ ...picked, error: result.message, canRetry: result.status === 0 || result.status >= 500 });
    }
    setBusy(false);
    if (failed.length === 0) return finish();
    setFiles(failed);
    setCreatedId(taskId);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (createdId) return upload(createdId);

    const checked = createTaskSchema.safeParse(values);
    const wrong: TaskErrors = checked.success ? {} : fieldErrors(checked.error);
    if (values.dueDate && values.dueDate < today) wrong.dueDate = 'Pilih hari ini atau sesudahnya';
    setErrors(wrong);
    if (!checked.success || wrong.dueDate) return focusFirstError(wrong);
    const badFile = files.find((picked) => picked.error);
    if (badFile) return document.getElementById(`file-${badFile.key}`)?.focus();

    setBusy('Menyimpan…');
    const result = await api<{ id: string }>('POST', `/projects/${projectId}/tasks`, checked.data);
    if (result.ok) return upload(result.data.id);
    setBusy(false);
    setErrors(result.fields ?? { form: result.message });
    if (result.fields) focusFirstError(result.fields);
  }

  const canRetry = files.some((picked) => picked.canRetry);
  const fileList = files.map(({ key, file, error }) => (
    <li key={key} className="flex items-center gap-3 border-b py-2 pr-1 pl-3">
      <FileIcon name={file.name} />
      <div className="min-w-0 flex-1 leading-[1.35]">
        <span className="block truncate font-semibold">{file.name}</span>
        <span role={error ? 'alert' : undefined} className={`text-sm ${error ? 'font-semibold text-destructive' : 'text-muted-foreground'}`}>{error ?? formatSize(file.size)}</span>
      </div>
      {!createdId && <Button id={`file-${key}`} variant="ghost" size="icon" aria-label={`Batalkan ${file.name}`} disabled={Boolean(busy)} onClick={() => setFiles(files.filter((picked) => picked.key !== key))} type="button"><Icon name="close" /></Button>}
    </li>
  ));

  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open) requestClose(); }}>
        <DialogContent tab="Task baru" tone="TODO" width={createdId ? 560 : 920} aria-describedby={undefined} onCloseAutoFocus={onCloseAutoFocus}>
          <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
            <DialogBody className="md:px-7 md:pt-6.5 md:pb-6">
              {createdId ? (
                <>
                  <p role="status"><strong className="block text-[17px]">Task sudah dibuat, tapi {files.length} file belum terunggah</strong>Lampiran bisa ditambahkan lagi nanti.</p>
                  <ul className="border-t">{fileList}</ul>
                </>
              ) : (
                <TaskFields values={values} onChange={(change) => setValues({ ...values, ...change })} errors={errors} members={members} userId={userId} today={today}>
                  <div role="group" aria-labelledby="task-files" className="flex min-w-0 flex-col gap-1.5">
                    <span id="task-files" className="font-semibold">Lampiran <span className="font-medium text-muted-foreground">(opsional)</span></span>
                    <div className="rounded-md border-2 border-dashed border-input">
                      <ul>{fileList}</ul>
                      <FilePicker onPick={addFiles} disabled={Boolean(busy)} />
                    </div>
                  </div>
                </TaskFields>
              )}
              {errors.form && <FieldError>{errors.form}</FieldError>}
            </DialogBody>
            <DialogFooter className="border-t py-3 md:px-7 md:py-4">
              <DialogClose asChild><Button variant={createdId && !canRetry ? 'default' : 'outline'} className="text-base" disabled={Boolean(busy)}>{createdId ? 'Lanjut tanpa file ini' : 'Batal'}</Button></DialogClose>
              {(!createdId || canRetry) && <Button type="submit" className="text-base max-sm:flex-[2_0_auto]!" pending={busy}>{createdId ? 'Unggah lagi' : 'Buat task'}</Button>}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent role="alertdialog" tab="Task baru" tone="TODO" titled onOpenAutoFocus={(e) => { e.preventDefault(); keepButton.current?.focus(); }}>
          <DialogBody>
            <div>
              <DialogTitle>Buang isian ini?</DialogTitle>
              <DialogDescription>Task belum dibuat, jadi isiannya tidak tersimpan.</DialogDescription>
            </div>
            {(values.title || values.description || files.length > 0) && (
              <div className="flex flex-col gap-3 rounded-md border-2 border-dashed border-input p-3.5">
                {(values.title || values.description) && (
                  <div className="leading-[1.45]">
                    <strong className="block truncate text-[17px]">{values.title}</strong>
                    <span className="line-clamp-3 break-words text-muted-foreground">{values.description}</span>
                  </div>
                )}
                {files.slice(0, 2).map(({ key, file }) => (
                  <div key={key} className="flex items-center gap-3">
                    <FileIcon name={file.name} />
                    <div className="min-w-0 leading-[1.35]"><strong className="block truncate">{file.name}</strong><span className="text-sm text-muted-foreground">{formatSize(file.size)}</span></div>
                  </div>
                ))}
                {files.length > 2 && <span className="text-sm text-muted-foreground">dan {files.length - 2} file lainnya</span>}
              </div>
            )}
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>Buang isian</Button>
            <Button ref={keepButton} onClick={() => setAsking(false)}>Lanjut mengisi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function FilePicker({ onPick, disabled }: { onPick: (files: FileList) => void; disabled: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <input ref={input} type="file" multiple accept={ACCEPTED_FILES} hidden onChange={(e) => {
        if (e.target.files?.length) onPick(e.target.files);
        e.target.value = ''; // so the same file can be picked again
      }} />
      <Button variant="outline" className="px-3.5" disabled={disabled} onClick={() => input.current?.click()} type="button"><Icon name="upload" />Pilih file</Button>
      <span className="flex-1 text-sm leading-[1.4] text-muted-foreground">PDF, PNG, JPG, atau DOCX, maks. 2 MB per file</span>
    </div>
  );
}
