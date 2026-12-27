import { z } from 'zod';
import { emailField } from './auth';
import { hasText } from './text';

export const MAX_DESCRIPTION = 5000;
export const descriptionTooLong = { error: 'Deskripsi maksimal 5.000 karakter' };

const name = z
  .string({ error: 'Isi nama project dulu' })
  .trim()
  .min(1, { error: 'Isi nama project dulu', abort: true })
  .max(100, { error: 'Nama project maksimal 100 karakter' })
  .refine(hasText, { error: 'Isi nama project dulu' });
const description = z.string({ error: 'Deskripsi harus berupa teks' }).trim().max(MAX_DESCRIPTION, descriptionTooLong).nullish().transform((text) => (text && hasText(text) ? text : null));

export const createProjectSchema = z.object({ name, description });

/** The form always sends both, so an empty description clears it. */
export const updateProjectSchema = createProjectSchema;

export const addMemberSchema = z.object({ email: emailField });

export type ProjectInput = z.output<typeof createProjectSchema>;
