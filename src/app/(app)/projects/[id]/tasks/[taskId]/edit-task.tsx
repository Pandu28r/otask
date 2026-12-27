'use client';

import { FieldError } from '@/components/field';
import { FolderIcon } from '@/components/status-folder';
import { clearErrors, focusFirstError, TaskFields, type Person, type TaskErrors, type TaskValues } from '@/components/task-fields';
import { showToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { api } from '@/lib/api-client';
import { fieldErrors } from '@/lib/field-errors';
import { createTaskSchema } from '@/schemas/task';
import type { TaskDetail } from '@/services/tasks';
import type { TaskStatus } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';

type Props = {
  task: TaskDetail;
  status: TaskStatus;
  members: Person[];
  userId: string;
  today: string;
  onClose: () => void;
  onCloseAutoFocus: (event: Event) => void;
};

const KEYS = ['title', 'description', 'assigneeId', 'dueDate', 'priority'] as const;

export function EditTaskDialog({ task, status, members, userId, today, onClose, onCloseAutoFocus }: Props) {
  const router = useRouter();
  const keepButton = useRef<HTMLButtonElement>(null);
  const [before] = useState<TaskValues>({ title: task.title, description: task.description, assigneeId: task.assignee.id, dueDate: task.dueDate, priority: task.priority });
  const [values, setValues] = useState(before);
  const [errors, setErrors] = useState<TaskErrors & { form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);

  const changed = KEYS.filter((key) => values[key].trim() !== before[key].trim());

  function requestClose() {
    if (busy) return;
    if (changed.length) setAsking(true);
    else onClose();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const checked = createTaskSchema.safeParse(values);
    const wrong: TaskErrors = checked.success ? {} : fieldErrors(checked.error);
    // A late task can still be edited, as long as its due date stays (B-04)
    if (values.dueDate && values.dueDate !== before.dueDate && values.dueDate < today) wrong.dueDate = 'Pilih hari ini atau sesudahnya';
    setErrors(wrong);
    if (!checked.success || wrong.dueDate) return focusFirstError(wrong);
    if (!changed.length) return onClose();

    setBusy(true);
    // Only what changed, so an edit by someone else on another field stays
    const result = await api('PATCH', `/tasks/${task.id}`, Object.fromEntries(changed.map((key) => [key, checked.data[key]])));
    setBusy(false);
    if (!result.ok) {
      setErrors(result.fields ?? { form: result.message });
      if (result.fields) focusFirstError(result.fields);
      return;
    }
    onClose();
    router.refresh();
    showToast({ icon: <FolderIcon status={status} />, title: checked.data.title, text: 'Perubahan tersimpan' });
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open) requestClose(); }}>
        <DialogContent typing tab="Ubah task" tone={status} width={920} aria-describedby={undefined} onCloseAutoFocus={onCloseAutoFocus}>
          <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
            <DialogBody className="md:px-7 md:pt-6.5 md:pb-6">
              <TaskFields values={values} onChange={(change) => { setValues({ ...values, ...change }); setErrors(clearErrors(errors, change)); }} errors={errors} members={members} userId={userId} today={today} />
              {errors.form && <FieldError>{errors.form}</FieldError>}
            </DialogBody>
            <DialogFooter className="border-t py-3 md:px-7 md:py-4">
              <DialogClose asChild><Button variant="outline" className="text-base" disabled={busy}>Batal</Button></DialogClose>
              <Button type="submit" className="text-base max-sm:flex-[2_0_auto]!" pending={busy && 'Menyimpan…'}>Simpan perubahan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent role="alertdialog" tab="Ubah task" tone={status} titled onOpenAutoFocus={(e) => { e.preventDefault(); keepButton.current?.focus(); }}>
          <DialogBody>
            <div>
              <DialogTitle>Buang perubahan ini?</DialogTitle>
              <DialogDescription>Perubahannya belum disimpan. Task tetap seperti sebelumnya.</DialogDescription>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>Buang perubahan</Button>
            <Button ref={keepButton} onClick={() => setAsking(false)}>Lanjut mengubah</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
