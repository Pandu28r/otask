'use client';

import { Icon } from '@/components/icon';
import { ProjectFormDialog } from '@/components/project-form';
import { Button } from '@/components/ui/button';
import { useRef, useState } from 'react';

export function CreateProject({ userName, className }: { userName: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button ref={button} className={className} onClick={() => setOpen(true)}><Icon name="plus" size={18} />Buat project</Button>
      <ProjectFormDialog open={open} onOpenChange={setOpen} userName={userName} onCloseAutoFocus={(e) => { e.preventDefault(); button.current?.focus(); }} />
    </>
  );
}
