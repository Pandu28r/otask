'use client';

import { useIsPhone } from '@/lib/use-is-phone';
import type { ReactNode } from 'react';
import { toast, Toaster as Sonner } from 'sonner';
import { Icon } from './icon';

type Props = { icon: ReactNode; title: string; text: string; action?: { label: string; onClick: () => void } };

/** Black bar for things that worked. Gone after 5 seconds, but it waits while the pointer is on it. */
export function showToast({ icon, title, text, action }: Props) {
  toast.dismiss(); // one at a time
  toast.custom((id) => (
    <div className="pointer-events-auto flex min-h-16 items-center gap-2.5 rounded-lg max-sm:ml-auto max-sm:w-fit max-sm:max-w-full bg-ink py-1.5 pr-1 pl-3.5 font-sans text-[15px] text-white sm:min-h-17 sm:w-[470px] sm:gap-4 sm:py-2 sm:pr-2 sm:pl-4.5">
      {/* Smaller on phones, so "Pindah ke In Progress" stays on one line */}
      <span className="shrink-0 max-sm:[zoom:0.85]">{icon}</span>
      <div className={`min-w-0 flex-1 leading-[1.35] ${action ? '' : 'max-sm:pr-2.5'}`}>
        <strong className="block truncate">{title}</strong>
        <span className="text-sm">{text}</span>
      </div>
      {action && (
        <button type="button" onClick={() => { toast.dismiss(id); action.onClick(); }} className="min-h-11 shrink-0 cursor-pointer rounded-md px-2 font-bold sm:px-3 underline underline-offset-3 focus-visible:outline-white">{action.label}</button>
      )}
      <button type="button" onClick={() => toast.dismiss(id)} aria-label="Tutup pesan" className="hidden size-11 shrink-0 cursor-pointer place-items-center rounded-md focus-visible:outline-white sm:grid"><Icon name="close" size={18} /></button>
    </div>
  ), { duration: 5000 });
}

export const hideToast = () => { toast.dismiss(); };

/** Bottom center on laptops. On phones top right under the header, only as wide as its text. Always under a popup (50), so it never covers its buttons. */
export function Toaster() {
  const isPhone = useIsPhone();
  const top = { top: 64, left: 12, right: 12 };
  // The strip beside a narrow toast lets taps through to the page
  return <Sonner position={isPhone ? 'top-right' : 'bottom-center'} offset={isPhone ? top : 28} mobileOffset={top} toastOptions={{ className: 'max-sm:pointer-events-none!' }} containerAriaLabel="Pesan" style={{ '--width': '470px', zIndex: 40 } as React.CSSProperties} />;
}
