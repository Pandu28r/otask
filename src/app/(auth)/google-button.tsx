'use client';

import { FieldError } from '@/components/field';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { useEffect, useState } from 'react';

const FAILED = 'Belum berhasil masuk dengan Google. Coba lagi.';
/** Codes from Better Auth and Google. Anything else gets the general message. */
const MESSAGES: Record<string, string> = {
  account_not_linked: 'Email Google ini sudah terdaftar dengan password. Masuk lewat isian di atas.',
  access_denied: 'Masuk dengan Google dibatalkan.',
};

export function GoogleButton({ enabled, error, disabled }: { enabled: boolean; error?: string; disabled: boolean }) {
  const [message, setMessage] = useState(error && (MESSAGES[error] ?? FAILED));
  const [pending, setPending] = useState(false);

  // Coming back from Google with the Back button can restore this page as it was left
  useEffect(() => {
    const unlock = (event: PageTransitionEvent) => { if (event.persisted) setPending(false); };
    window.addEventListener('pageshow', unlock);
    return () => window.removeEventListener('pageshow', unlock);
  }, []);

  async function signIn() {
    setMessage(undefined);
    setPending(true);
    // Leaves for Google when it works, so only a failure continues below
    const { error: failure } = await authClient.signIn
      .social({ provider: 'google', callbackURL: '/dashboard', errorCallbackURL: '/login' })
      .catch(() => ({ error: { status: 0 } }));
    if (!failure) return;
    setPending(false);
    setMessage(failure.status === 429 ? 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.' : failure.status ? FAILED : 'Tidak bisa terhubung. Periksa koneksi internet, lalu coba lagi.');
  }

  return (
    <>
      <div data-move="or" className="flex items-center gap-3 text-muted-foreground"><span className="h-px flex-1 bg-border" />atau<span className="h-px flex-1 bg-border" /></div>
      {/* Look prescribed by Google's branding guidelines */}
      <Button data-move="google" variant="outline" disabled={disabled || !enabled} aria-describedby={enabled ? undefined : 'google-note'} pending={pending && 'Membuka Google…'} onClick={signIn} type="button" className="min-h-11.5 w-full gap-2.5 border-[#747775] font-[Roboto,Arial,sans-serif] text-[15px] font-medium text-[#1F1F1F]">
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny local file, nothing to optimize */}
        <img src="/logo/google-g.png" alt="" width={20} height={20} />
        Lanjutkan dengan Google
      </Button>
      {!enabled && <p id="google-note" data-move="google-note" className="text-center text-sm text-balance text-muted-foreground">Login Google belum diaktifkan. Lihat README bagian Isi .env</p>}
      {enabled && message && <FieldError>{message}</FieldError>}
    </>
  );
}
