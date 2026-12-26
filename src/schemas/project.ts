import { z } from 'zod';
import { emailField } from './auth';

const name = z
  .string({ error: 'Isi nama project dulu' })
  .trim()
  .min(1, { error: 'Isi nama project dulu' })
  .max(100, { error: 'Nama project maksimal 100 karakter' });
const description = z.string({ error: 'Deskripsi harus berupa teks' }).trim().nullish().transform((text) => text || null);

export const createProjectSchema = z.object({ name, description });

/** The form always sends both, so an empty description clears it. */
export const updateProjectSchema = createProjectSchema;

export const addMemberSchema = z.object({ email: emailField });

export type ProjectInput = z.output<typeof createProjectSchema>;
