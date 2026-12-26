import { Avatar } from '@/components/avatar';
import { LogoMark } from '@/components/logo';
import { getUser } from '@/lib/session';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { AuthFolder } from './auth-folder';

const PREVIEW = [
  { name: 'To Do', color: 'var(--status-todo)', cards: [['Uji form pendaftaran penjual', 'Budi', '29 Des'], ['Siapkan akun demo', 'Andi', '31 Des']] },
  { name: 'In Progress', color: 'var(--status-in-progress)', cards: [['Halaman detail produk', 'Budi', '30 Des']] },
  { name: 'Done', color: 'var(--status-done)', cards: [['Skema database', 'Andi', '22 Des']] },
];

export default async function AuthLayout({ children }: { children: ReactNode }) {
  if (await getUser()) redirect('/dashboard');

  // 572px is the height of Daftar, the taller form. Both forms start at the same place, so the tabs stay still
  return (
    <main className="mx-auto grid min-h-dvh max-w-[1280px] content-start gap-5.5 px-3 pt-6 pb-3 lg:grid-cols-[minmax(0,1fr)_448px] lg:gap-16 lg:px-18 lg:pt-[clamp(12px,calc((100dvh-572px)/2),240px)]">
      <div className="flex flex-col gap-2.5 px-1 lg:gap-7 lg:px-0">
        <div className="flex items-center gap-3 text-[26px] font-extrabold tracking-[-0.02em] lg:text-[32px]">
          <span className="lg:hidden"><LogoMark size={36} /></span>
          <span className="hidden lg:block"><LogoMark size={44} /></span>
          Otask
        </div>
        <h1 className="max-w-[600px] text-[17px] leading-[1.4] text-muted-foreground lg:text-[40px] lg:leading-[1.18] lg:font-extrabold lg:tracking-[-0.03em] lg:text-foreground">
          Siapa mengerjakan apa, sampai mana, dan kapan tenggatnya.
        </h1>
        <div aria-hidden="true" className="hidden grid-cols-3 items-start gap-3.5 lg:grid">
          {PREVIEW.map((status) => (
            <div key={status.name} className="folder" style={{ '--folder': status.color } as React.CSSProperties}>
              <div className="folder-tab text-[17px]">{status.name}<span className="font-medium">{status.cards.length}</span></div>
              <div className="folder-body flex flex-col gap-2.5">
                {status.cards.map(([title, person, date]) => (
                  <div key={title} className="flex flex-col gap-2.5 rounded-md bg-surface p-3.5">
                    <strong className="leading-[1.35]">{title}</strong>
                    <div className="flex items-center gap-2 text-sm"><Avatar name={person} /><span className="flex-1 font-semibold">{person}</span><span className="text-muted-foreground">{date}</span></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <AuthFolder>{children}</AuthFolder>
    </main>
  );
}
