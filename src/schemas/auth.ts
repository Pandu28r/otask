import { z } from 'zod';

export const emailField = z
  .string({ error: 'Isi email dulu' })
  .trim()
  .toLowerCase()
  .min(1, { error: 'Isi email dulu', abort: true })
  .pipe(z.email({ error: 'Tulis email lengkap, misalnya nama@contoh.id' }));

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ error: 'Isi password dulu' }).min(1, { error: 'Isi password dulu' }),
});

export const registerSchema = z.object({
  name: z.string({ error: 'Isi nama dulu' }).trim().min(1, { error: 'Isi nama dulu' }),
  email: emailField,
  password: z
    .string({ error: 'Isi password dulu' })
    .min(1, { error: 'Isi password dulu', abort: true })
    .min(8, { error: 'Password minimal 8 karakter' })
    .max(128, { error: 'Password maksimal 128 karakter' }), // Better Auth's own limit
});
