'use client';

import { Avatar } from '@/components/avatar';
import { describe, Field, FieldError } from '@/components/field';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api-client';
import { fieldErrors } from '@/lib/field-errors';
import { goToField } from '@/lib/touch';
import { createProjectSchema } from '@/schemas/project';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition, type ComponentProps, type FormEvent } from 'react';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Leave out to make a new project. */
  project?: { id: string; name: string; description: string | null };
  userName: string;
} & Pick<ComponentProps<typeof DialogContent>, 'onCloseAutoFocus'>;

/** One popup for both "Project baru" and "Ubah project". */
export function ProjectFormDialog({ open, onOpenChange, onCloseAutoFocus, ...form }: Props) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!busy) onOpenChange(next); }}>
      {/* A click outside is easily a slip, and would throw away what was typed */}
      <DialogContent typing tab={form.project ? 'Ubah project' : 'Project baru'} aria-describedby={undefined} onInteractOutside={(e) => e.preventDefault()} onCloseAutoFocus={onCloseAutoFocus}>
        <ProjectForm {...form} setBusy={setBusy} onSaved={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function ProjectForm({ project, userName, setBusy, onSaved }: Pick<Props, 'project' | 'userName'> & { setBusy: (busy: boolean) => void; onSaved: () => void }) {
  const router = useRouter();
  const nameInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(project?.name ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [errors, setErrors] = useState<{ name?: string; description?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);
  const [opening, startOpening] = useTransition();

  function fail(next: typeof errors) {
    setErrors(next);
    if (next.name) goToField(nameInput.current);
    else if (next.description) goToField(document.getElementById('project-description'));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const checked = createProjectSchema.safeParse({ name, description });
    if (!checked.success) return fail(fieldErrors(checked.error));

    setErrors({});
    setSaving(true);
    setBusy(true);
    const result = await (project
      ? api<{ id: string }>('PATCH', `/projects/${project.id}`, checked.data)
      : api<{ id: string }>('POST', '/projects', checked.data));
    setSaving(false);
    setBusy(false);
    if (!result.ok) return fail(result.fields?.name || result.fields?.description ? result.fields : { form: result.message });

    if (!project) return startOpening(() => router.push(`/projects/${result.data.id}`));
    router.refresh();
    onSaved();
  }

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <DialogBody className="sm:px-7 sm:pt-6.5 sm:pb-6">
        <Field id="project-name" label="Nama project" error={errors.name}>
          <Input ref={nameInput} {...describe('project-name', errors.name)} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        </Field>
        <Field id="project-description" label={<span>Deskripsi <span className="font-medium text-muted-foreground">(opsional)</span></span>} error={errors.description}>
          <Textarea {...describe('project-description', errors.description)} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Misalnya tujuan dan untuk siapa" className="min-h-24" />
        </Field>
        {!project && (
          <p className="flex items-center gap-3 rounded-md bg-background px-3.5 py-3 leading-[1.4]">
            <Avatar name={userName} size={32} />
            Kamu jadi owner. Anggota bisa ditambahkan setelah project jadi.
          </p>
        )}
        {errors.form && <FieldError>{errors.form}</FieldError>}
      </DialogBody>
      <DialogFooter className="border-t py-3 sm:px-7 sm:py-4">
        <DialogClose asChild><Button variant="outline" className="text-base" disabled={saving || opening}>Batal</Button></DialogClose>
        <Button type="submit" className="text-base max-sm:flex-[2_0_auto]!" pending={saving ? 'Menyimpan…' : opening && 'Membuka…'}>{project ? 'Simpan perubahan' : 'Buat project'}</Button>
      </DialogFooter>
    </form>
  );
}
