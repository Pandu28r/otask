import type { ReactNode } from 'react';
import { Icon } from './icon';
import { Label } from './ui/label';

/** Red text with an icon, placed right under the input that is wrong. */
export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="flex items-start gap-1.5 text-sm font-semibold text-destructive">
      <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

/** Spread on the input, so screen readers hear the message or the hint that belongs to it. */
export function describe(id: string, error?: ReactNode, hint?: ReactNode) {
  return { id, 'aria-invalid': Boolean(error), 'aria-describedby': error || hint ? `${id}-note` : undefined };
}

export function Field({ id, label, error, hint, children }: { id: string; label: ReactNode; error?: ReactNode; hint?: ReactNode; children: ReactNode }) {
  return (
    <div data-move={id} className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? <FieldError id={`${id}-note`}>{error}</FieldError> : hint ? <p id={`${id}-note`} className="text-sm text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
