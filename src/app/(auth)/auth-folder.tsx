'use client';

import { FolderTabs } from '@/components/folder-tabs';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useState, type ReactNode } from 'react';

const EmailContext = createContext<[string, (email: string) => void]>(['', () => {}]);

/** The email stays filled in when switching between Masuk and Daftar. */
export const useSharedEmail = () => useContext(EmailContext);

export function AuthFolder({ children }: { children: ReactNode }) {
  const email = useState('');
  const open = usePathname() === '/register' ? 'register' : 'login';

  return (
    <div className="text-[17px] [--folder-pad:8px] lg:[--folder-pad:10px]">
      <FolderTabs
        label="Masuk atau daftar"
        unit="px"
        open={open}
        color="var(--ink)"
        textColor="#FFFFFF"
        bodyStyle={{ padding: 'var(--folder-pad)' }}
        tabs={[
          { id: 'login', name: 'Masuk', width: 96, href: '/login' },
          { id: 'register', name: 'Daftar', width: 96, href: '/register' },
        ]}
      >
        <div className="rounded-md bg-surface px-4 py-5 text-[15px] lg:p-7">
          <EmailContext.Provider value={email}>{children}</EmailContext.Provider>
        </div>
      </FolderTabs>
    </div>
  );
}
