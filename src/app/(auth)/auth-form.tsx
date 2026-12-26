'use client';

import { describe, Field, FieldError } from '@/components/field';
import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';
import { fieldErrors } from '@/lib/field-errors';
import { loginSchema, registerSchema } from '@/schemas/auth';
import Link from 'next/link';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { usePanelMotion, useSharedEmail } from './auth-folder';
import { GoogleButton } from './google-button';

type Errors = Partial<Record<'name' | 'email' | 'password' | 'form', ReactNode>>;

export function AuthForm({ mode, google, googleError }: { mode: 'login' | 'register'; google: boolean; googleError?: string }) {
  const isRegister = mode === 'register';
  const form = useRef<HTMLFormElement>(null);
  usePanelMotion(form);
  const [email, setEmail] = useSharedEmail();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  function fail(next: Errors) {
    setErrors(next);
    const first = (['name', 'email', 'password'] as const).find((key) => next[key]);
    if (first) form.current?.querySelector<HTMLInputElement>(`#${first}`)?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const checked = isRegister ? registerSchema.safeParse({ name, email, password }) : loginSchema.safeParse({ email, password });
    if (!checked.success) return fail(fieldErrors(checked.error));

    setErrors({});
    setPending(true);
    const { error } = await (isRegister
      ? authClient.signUp.email({ ...checked.data, name: name.trim() })
      : authClient.signIn.email(checked.data)
    ).catch(() => ({ error: { status: 0, code: undefined } }));

    // A full page load, so nothing from the signed-out visit stays cached
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (!error) return window.location.assign('/dashboard');
    setPending(false);

    if (error.code === 'INVALID_EMAIL_OR_PASSWORD') return fail({ email: ' ', password: 'Email atau password salah' });
    if (error.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL') {
      return fail({ email: <>Email ini sudah punya akun. <Link href="/login" className="font-bold underline underline-offset-3">Masuk dengan email ini</Link></> });
    }
    if (error.status === 429) return fail({ form: 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.' });
    fail({ form: error.status ? 'Ada masalah di server. Coba lagi sebentar lagi.' : 'Tidak bisa terhubung. Periksa koneksi internet, lalu coba lagi.' });
  }

  const hint = isRegister ? 'Minimal 8 karakter' : undefined;
  // ' ' marks the email as wrong without a second message: we never say which of the two is wrong
  const emailNote = errors.email === ' ' ? undefined : errors.email;

  return (
    <form ref={form} onSubmit={submit} noValidate aria-label={isRegister ? 'Daftar' : 'Masuk'} className="flex flex-col gap-4">
      {isRegister && (
        <Field id="name" label="Nama" error={errors.name}>
          <Input {...describe('name', errors.name)} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </Field>
      )}
      <Field id="email" label="Email" error={emailNote}>
        <Input {...describe('email', emailNote)} aria-invalid={Boolean(errors.email)} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </Field>
      <Field id="password" label="Password" error={errors.password} hint={hint}>
        <div className="relative">
          <Input {...describe('password', errors.password, hint)} type={visible ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={isRegister ? 'new-password' : 'current-password'} className="pr-13" />
          <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'} className="absolute top-px right-px grid size-11 cursor-pointer place-items-center rounded-md">
            <Icon name={visible ? 'eye-off' : 'eye'} />
          </button>
        </div>
      </Field>
      <Button data-move="submit" type="submit" size="lg" pending={pending && 'Memeriksa…'} className="mt-1 w-full">{isRegister ? 'Daftar' : 'Masuk'}</Button>
      {errors.form && <FieldError>{errors.form}</FieldError>}
      <GoogleButton enabled={google} error={googleError} disabled={pending} />
    </form>
  );
}
