'use client';

import { Icon } from '@/components/icon';
import type { Person } from '@/components/task-fields';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { STATUS_LABEL, STATUSES } from '@/lib/status';
import { useEarlyText } from '@/lib/use-early-text';
import type { TaskFilter } from '@/schemas/task';
import type { TaskStatus } from '@prisma/client';
import type { ChangeEvent } from 'react';

const ALL = 'ALL'; // Radix does not allow an empty value

export function BoardFilters({ filter, onChange, members }: { filter: TaskFilter; onChange: (change: TaskFilter) => void; members: Person[] }) {
  const search = { value: filter.q ?? '', onChange: (e: ChangeEvent<HTMLInputElement>) => onChange({ q: e.target.value }) };
  const searchInput = useEarlyText(search);
  const active = Boolean(filter.q || filter.assigneeId || filter.status);
  const assignee = members.find((member) => member.id === filter.assigneeId);
  const everyone = <><span className="sm:hidden">Semua orang</span><span className="max-sm:hidden">Semua assignee</span></>;
  // The chosen name is written out here, because Radix only knows it after the first paint
  const trigger = 'min-h-11 w-auto px-3 text-[15px] font-semibold sm:px-3.5';
  return (
    <div role="search" aria-label="Cari dan filter task" className="flex gap-2 sm:flex-wrap sm:gap-2.5">
      <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-md border border-input bg-surface px-3 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-ink sm:max-w-105 sm:flex-[1_1_260px] sm:px-3.5">
        <Icon name="search" />
        <input type="search" aria-label="Cari judul task" placeholder="Cari judul task…" {...search} ref={searchInput} className="h-10 w-full min-w-0 bg-transparent outline-none! placeholder:text-muted-foreground max-sm:text-base" />
      </label>
      <Select value={filter.status ?? ALL} onValueChange={(value) => onChange({ status: value === ALL ? undefined : (value as TaskStatus) })}>
        <SelectTrigger aria-label="Filter status" className={`${trigger} max-sm:hidden`}><SelectValue>{filter.status ? STATUS_LABEL[filter.status] : 'Semua status'}</SelectValue></SelectTrigger>
        <SelectContent align="start">
          <SelectItem value={ALL}>Semua status</SelectItem>
          {STATUSES.map((status) => <SelectItem key={status} value={status}>{STATUS_LABEL[status]}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filter.assigneeId ?? ALL} onValueChange={(value) => onChange({ assigneeId: value === ALL ? undefined : value })}>
        <SelectTrigger aria-label="Filter assignee" className={`${trigger} max-w-40 shrink-0 sm:max-w-60`}><SelectValue>{assignee?.name ?? everyone}</SelectValue></SelectTrigger>
        <SelectContent align="end">
          <SelectItem value={ALL}>{everyone}</SelectItem>
          {members.map((member) => <SelectItem key={member.id} value={member.id}>{member.name}</SelectItem>)}
        </SelectContent>
      </Select>
      {active && <Button variant="ghost" className="px-3 max-sm:hidden" onClick={() => onChange({ q: undefined, status: undefined, assigneeId: undefined })}><Icon name="close" size={18} />Hapus filter</Button>}
    </div>
  );
}
