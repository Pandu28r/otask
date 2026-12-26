'use client';

import { FolderTabs } from '@/components/folder-tabs';
import { playPanel, takePanelPhoto, type PanelPhoto } from '@/lib/panel-motion';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

const EmailContext = createContext<[string, (email: string) => void]>(['', () => {}]);

/** The email stays filled in when switching between Masuk and Daftar. */
export const useSharedEmail = () => useContext(EmailContext);

const PhotoContext = createContext<RefObject<PanelPhoto | null>>({ current: null });

/** Each form photographs the panel as it leaves, and the next form plays the change from there. */
export function usePanelMotion(formRef: RefObject<HTMLFormElement | null>) {
  const photoRef = useContext(PhotoContext);
  useLayoutEffect(() => {
    const panel = formRef.current!.parentElement!;
    if (photoRef.current) playPanel(panel, photoRef.current);
    photoRef.current = null;
    return () => { photoRef.current = takePanelPhoto(panel); };
  }, [formRef, photoRef]);
}

export function AuthFolder({ children }: { children: ReactNode }) {
  const email = useState('');
  const photoRef = useRef<PanelPhoto>(null);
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
          <PhotoContext.Provider value={photoRef}><EmailContext.Provider value={email}>{children}</EmailContext.Provider></PhotoContext.Provider>
        </div>
      </FolderTabs>
    </div>
  );
}
