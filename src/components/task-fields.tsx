'use client';

import { goToField } from '@/lib/touch';
import { describe, Field, FieldError } from '@/components/field';
import { PriorityBars } from '@/components/task-info';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/due';
import { PRIORITY_LABEL } from '@/lib/status';
import type { TaskPriority } from '@prisma/client';
import type { ReactNode } from 'react';

export type TaskValues = { title: string; description: string; assigneeId: string; dueDate: string; priority: TaskPriority | '' };
export type TaskErrors = Partial<Record<keyof TaskValues, string>>;
export type Person = { id: string; name: string };

/** In reading order. The first wrong one gets the focus. */
const FIELD_IDS: Record<keyof TaskValues, string> = { title: 'task-title', description: 'task-description', assigneeId: 'task-assignee', dueDate: 'task-due', priority: 'task-LOW' };

export function focusFirstError(errors: TaskErrors) {
  const first = (Object.keys(FIELD_IDS) as (keyof TaskValues)[]).find((key) => errors[key]);
  if (first) goToField(document.getElementById(FIELD_IDS[first]));
}

/** A message goes away as soon as its input changes. Submitting checks everything again. */
export function clearErrors<T extends TaskErrors>(errors: T, change: Partial<TaskValues>): T {
  return { ...errors, ...Object.fromEntries(Object.keys(change).map((key) => [key, undefined])) };
}

type Props = {
  values: TaskValues;
  onChange: (change: Partial<TaskValues>) => void;
  errors: TaskErrors;
  members: Person[];
  userId: string;
  /** YYYY-MM-DD in WIB, from the server. */
  today: string;
  /** Under the description on laptops, last on phones. */
  children?: ReactNode;
};

/** The five required inputs of a task, for both the new and the edit form. */
export function TaskFields({ values, onChange, errors, members, userId, today, children }: Props) {
  const assigneeHint = 'Hanya anggota project ini';
  const dueHint = `Paling cepat hari ini, ${formatDate(today, true)}`;
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_312px] md:grid-rows-[auto_1fr] md:gap-x-8 md:gap-y-4.5">
      <div className="flex flex-col gap-4 md:gap-4.5">
        <Field id={FIELD_IDS.title} label="Judul" error={errors.title}>
          <Input {...describe(FIELD_IDS.title, errors.title)} value={values.title} onChange={(e) => onChange({ title: e.target.value })} autoComplete="off" />
        </Field>
        <Field id={FIELD_IDS.description} label="Deskripsi" error={errors.description}>
          <Textarea {...describe(FIELD_IDS.description, errors.description)} rows={4} value={values.description} onChange={(e) => onChange({ description: e.target.value })} />
        </Field>
      </div>

      <div className="flex flex-col gap-4 md:row-span-2 md:gap-4.5">
        <Field id={FIELD_IDS.assigneeId} label="Assignee" error={errors.assigneeId} hint={assigneeHint}>
          <Select value={values.assigneeId} onValueChange={(assigneeId) => onChange({ assigneeId })}>
            <SelectTrigger {...describe(FIELD_IDS.assigneeId, errors.assigneeId, assigneeHint)}><SelectValue placeholder="Pilih anggota" /></SelectTrigger>
            <SelectContent>
              {members.map((member) => <SelectItem key={member.id} value={member.id}>{member.name}{member.id === userId && ' (kamu)'}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field id={FIELD_IDS.dueDate} label="Tenggat" error={errors.dueDate} hint={dueHint}>
          <Input {...describe(FIELD_IDS.dueDate, errors.dueDate, dueHint)} type="date" min={today} value={values.dueDate} onChange={(e) => onChange({ dueDate: e.target.value })} />
        </Field>
        <fieldset aria-describedby={errors.priority ? 'task-priority-note' : undefined} className="flex min-w-0 flex-col gap-1.5">
          <legend className="mb-1.5 font-semibold">Prioritas</legend>
          <div className="flex gap-2">
            {(['LOW', 'MEDIUM', 'HIGH'] as const).map((priority) => {
              const chosen = values.priority === priority;
              return (
                <label key={priority} className={`flex min-h-11.5 flex-1 cursor-pointer items-center justify-center gap-1.75 rounded-md border font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${chosen ? 'border-ink bg-ink text-white' : errors.priority ? 'border-destructive bg-surface shadow-[0_0_0_1px_var(--danger)]' : 'border-input bg-surface hover:bg-muted'}`}>
                  <input type="radio" id={`task-${priority}`} name="priority" checked={chosen} onChange={() => onChange({ priority })} className="sr-only" />
                  <PriorityBars priority={priority} onDark={chosen} />
                  {PRIORITY_LABEL[priority]}
                </label>
              );
            })}
          </div>
          {errors.priority && <FieldError id="task-priority-note">{errors.priority}</FieldError>}
        </fieldset>
      </div>
      {children}
    </div>
  );
}
