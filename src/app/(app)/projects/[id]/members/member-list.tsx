'use client';

import { Avatar } from '@/components/avatar';
import { describe, Field, FieldError } from '@/components/field';
import { Icon } from '@/components/icon';
import { PeopleFolder, PersonLine, RingAvatar } from '@/components/person';
import { FolderCount, FolderIcon, LongArrow } from '@/components/status-folder';
import { showToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api-client';
import { fieldErrors } from '@/lib/field-errors';
import { firstName } from '@/lib/names';
import { STATUS_LABEL, STATUSES } from '@/lib/status';
import { addMemberSchema } from '@/schemas/project';
import type { Member } from '@/services/members';
import type { TaskStatus } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';

type Project = { id: string; canManage: boolean; owner: { id: string; name: string } };
type Held = { id: string; title: string; status: TaskStatus; assigneeId: string };

export function MemberList({ project, members, tasks, userId }: { project: Project; members: Member[]; tasks: Held[]; userId: string }) {
  const router = useRouter();
  const [leaving, setLeaving] = useState<Member | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  return (
    <PeopleFolder title="Anggota" count={members.length} className="max-w-215">
      {project.canManage && <AddMember projectId={project.id} memberCount={members.length} />}
      <div aria-hidden="true" className="hidden grid-cols-[minmax(0,1fr)_190px_120px] gap-5 px-7 pt-3.5 pb-2 text-sm text-muted-foreground sm:grid"><span>Anggota</span><span>Task yang dipegang</span></div>
      <ul ref={list} tabIndex={-1} aria-label="Daftar anggota" className="outline-none">
        {members.map((member) => (
          <li key={member.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b px-4 py-3 last:border-b-0 sm:min-h-19 sm:grid-cols-[minmax(0,1fr)_190px_120px] sm:gap-5 sm:px-7">
            <PersonLine name={member.name} email={member.email} isYou={member.id === userId} />
            <div className="flex gap-1.5 max-sm:order-last max-sm:col-span-2 max-sm:pl-13">
              {STATUSES.map((status) => <span key={status} className="flex"><span className="sr-only">{STATUS_LABEL[status]}: </span><FolderCount small status={status} count={member.taskCounts[status]} /></span>)}
            </div>
            <div className="justify-self-end">
              {member.isOwner ? <span className="flex min-h-7 items-center rounded-md bg-ink px-3 text-sm font-bold text-white">Owner</span>
                : project.canManage && (
                  // The refresh brings the newest tasks into the popup
                  <Button variant="outline" className="px-3.5" aria-label={`Keluarkan ${member.name}`} onClick={(e) => { opener.current = e.currentTarget; setLeaving(member); router.refresh(); }}>Keluarkan</Button>
                )}
            </div>
          </li>
        ))}
      </ul>
      {leaving && (
        <RemoveMember
          project={project}
          member={leaving}
          tasks={tasks.filter((task) => task.assigneeId === leaving.id)}
          userId={userId}
          onClose={() => setLeaving(null)}
          onCloseAutoFocus={(e) => { e.preventDefault(); (opener.current?.isConnected ? opener.current : list.current)?.focus(); }}
        />
      )}
    </PeopleFolder>
  );
}

function AddMember({ projectId, memberCount }: { projectId: string; memberCount: number }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [failed, setFailed] = useState({ message: '', memberCount });
  // "Already a member" is no longer true once the list has changed
  const error = failed.memberCount === memberCount ? failed.message : '';
  const [busy, setBusy] = useState(false);

  function fail(message: string) {
    setFailed({ message, memberCount });
    document.getElementById('member-email')?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const checked = addMemberSchema.safeParse({ email });
    if (!checked.success) return fail(fieldErrors(checked.error).email);
    setBusy(true);
    const result = await api<{ name: string; email: string }>('POST', `/projects/${projectId}/members`, checked.data);
    setBusy(false);
    if (!result.ok) return fail(result.fields?.email ?? result.message);
    setEmail('');
    setFailed({ message: '', memberCount });
    showToast({ icon: <Avatar name={result.data.name} size={34} />, title: `${result.data.name} masuk ke project`, text: 'Sudah bisa membuka project ini dan diberi task' });
    router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate className="border-b p-4 sm:p-7">
      <Field id="member-email" label="Tambah anggota lewat email" error={error}>
        <div className="flex gap-2.5">
          <Input {...describe('member-email', error)} type="email" inputMode="email" autoComplete="off" placeholder="nama@contoh.id" className="min-w-0 flex-1" value={email} onChange={(e) => { setEmail(e.target.value); setFailed({ message: '', memberCount }); }} />
          <Button type="submit" className="min-h-11.5 text-base" pending={busy && 'Menambah…'}><Icon name="add-member" className="max-sm:hidden" />Tambah</Button>
        </div>
      </Field>
    </form>
  );
}

type RemoveProps = { project: Project; member: Member; tasks: Held[]; userId: string; onClose: () => void; onCloseAutoFocus: (event: Event) => void };

/** Shows which tasks go to the owner (F-09). */
function RemoveMember({ project, member, tasks, userId, onClose, onCloseAutoFocus }: RemoveProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const name = firstName(member.name);
  const owner = project.owner.id === userId ? 'kamu' : firstName(project.owner.name);

  async function remove() {
    setError('');
    setBusy(true);
    const result = await api<{ movedTasks: number }>('DELETE', `/projects/${project.id}/members/${member.id}`);
    setBusy(false);
    router.refresh();
    // 404: someone else already did it
    if (!result.ok && result.status !== 404) return setError(result.message);
    const moved = result.ok ? result.data.movedTasks : 0;
    onClose();
    showToast({ icon: <Avatar name={member.name} size={34} />, title: `${member.name} keluar dari project`, text: moved ? `${moved} task-nya sekarang di ${owner}` : 'Tidak ada task yang pindah' });
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <DialogContent role="alertdialog" tab="Anggota project" titled onCloseAutoFocus={onCloseAutoFocus}>
        <DialogBody>
          <div>
            <DialogTitle>Keluarkan {name} dari project?</DialogTitle>
            <DialogDescription>{tasks.length ? `${tasks.length} task-nya pindah ke ${owner}. ` : 'Tidak ada task yang dia pegang. '}{name} bisa ditambahkan lagi kapan saja.</DialogDescription>
          </div>
          {tasks.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2.5 font-bold">
                <RingAvatar name={member.name} leaving /><span className="max-w-[28%] truncate">{name}</span>
                <LongArrow />
                <RingAvatar name={project.owner.name} /><span className="max-w-[28%] truncate capitalize">{owner}</span>
              </div>
              <ul className="flex flex-col gap-1.5">
                {tasks.slice(0, 5).map((task) => (
                  <li key={task.id} className="flex min-h-10 items-center gap-2.5 rounded-md border border-input px-3 font-semibold"><FolderIcon status={task.status} width={22} /><span className="sr-only">{STATUS_LABEL[task.status]}: </span><span className="truncate">{task.title}</span></li>
                ))}
                {tasks.length > 5 && <li className="text-sm text-muted-foreground">dan {tasks.length - 5} task lainnya</li>}
              </ul>
            </div>
          )}
          {error && <FieldError>{error}</FieldError>}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline" disabled={busy}>Batal</Button></DialogClose>
          <Button pending={busy && 'Mengeluarkan…'} onClick={remove}>Keluarkan {name}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
