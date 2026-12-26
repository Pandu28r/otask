import type { ReactNode } from 'react';
import { Avatar } from './avatar';

export function PersonLine({ name, email, isYou = false, ring }: { name: string; email: string; isYou?: boolean; ring?: 'leaving' }) {
  return (
    <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
      {ring ? <RingAvatar name={name} leaving /> : <Avatar name={name} size={40} />}
      <div className="min-w-0 leading-[1.35]">
        <strong className="block text-base break-words">{name}{isYou && <span className="font-medium text-muted-foreground"> (kamu)</span>}</strong>
        <span className="block text-sm break-all text-muted-foreground">{email}</span>
      </div>
    </div>
  );
}

/** Dashed for who goes, solid for who takes over. */
export function RingAvatar({ name, leaving = false }: { name: string; leaving?: boolean }) {
  return <span className={`flex shrink-0 rounded-full border-2 p-0.75 ${leaving ? 'border-dashed border-input' : 'border-ink'}`}><Avatar name={name} size={40} /></span>;
}

/** The black folder around a list of people. */
export function PeopleFolder({ title, count, children, className = '' }: { title: string; count?: number; children: ReactNode; className?: string }) {
  return (
    <div className={`folder ${className}`} style={{ '--folder': 'var(--ink)' } as React.CSSProperties}>
      <div className="folder-tab min-h-11! text-[17px] text-white!"><h1>{title} {count !== undefined && <span className="font-medium tabular-nums">{count}</span>}</h1></div>
      <div className="folder-body p-2! sm:p-2.5!"><div className="rounded-md bg-surface pb-2">{children}</div></div>
    </div>
  );
}
