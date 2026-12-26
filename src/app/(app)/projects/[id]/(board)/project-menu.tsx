'use client';

import { Icon } from '@/components/icon';
import { ProjectFormDialog } from '@/components/project-form';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { ProjectDetail } from '@/services/projects';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { DeleteProjectDialog } from './delete-project';

/** Only for the owner and admins. The server checks this again on every request. */
export function ProjectMenu({ project, user }: { project: ProjectDetail; user: { id: string; name: string } }) {
  const router = useRouter();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<'edit' | 'delete' | null>(null);
  const close = (next: boolean) => { if (!next) setOpen(null); };
  // The menu item that opened the popup is gone by then
  const focusButton = (event: Event) => { event.preventDefault(); button.current?.focus(); };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button ref={button} variant="outline" size="icon" aria-label="Menu project"><Icon name="more" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="p-2">
          <DropdownMenuItem onSelect={() => setOpen('edit')}><Icon name="edit" />Ubah project</DropdownMenuItem>
          <DropdownMenuItem asChild><Link href={`/projects/${project.id}/members`}><Icon name="members" />Kelola anggota</Link></DropdownMenuItem>
          <DropdownMenuSeparator />
          {/* The refresh brings the newest task and file counts into the popup */}
          <DropdownMenuItem variant="destructive" onSelect={() => { setOpen('delete'); router.refresh(); }}><Icon name="trash" />Hapus project</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ProjectFormDialog open={open === 'edit'} onOpenChange={close} project={project} userName={user.name} onCloseAutoFocus={focusButton} />
      <DeleteProjectDialog open={open === 'delete'} onOpenChange={close} project={project} userId={user.id} onCloseAutoFocus={focusButton} />
    </>
  );
}
