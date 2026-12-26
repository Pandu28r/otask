'use client';

import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { ACCEPTED_FILES } from '@/lib/files';
import { useRef, type ReactNode } from 'react';

export function FilePicker({ onPick, disabled = false, children }: { onPick: (files: File[]) => void; disabled?: boolean; children: ReactNode }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <input ref={input} type="file" multiple accept={ACCEPTED_FILES} hidden onChange={(e) => {
        const files = Array.from(e.target.files ?? []);
        e.target.value = ''; // so the same file can be picked again
        if (files.length) onPick(files);
      }} />
      <Button variant="outline" className="px-3.5" disabled={disabled} onClick={() => input.current?.click()} type="button"><Icon name="upload" />Pilih file</Button>
      <span className="flex-1 text-sm leading-[1.4] text-muted-foreground">{children}</span>
    </div>
  );
}
