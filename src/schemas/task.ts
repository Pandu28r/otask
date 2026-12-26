import { z } from 'zod';

const status = (message: string) => z.enum(['TODO', 'IN_PROGRESS', 'DONE'], { error: message });

/**
 * "Not before today" is not checked here: on an edit it depends on the stored date (B-04),
 * so the service decides. strictObject refuses unknown fields, so status cannot slip in.
 */
export const createTaskSchema = z.strictObject(
  {
    title: z.string({ error: 'Isi judul dulu' }).trim().min(1, { error: 'Isi judul dulu' }).max(200, { error: 'Judul maksimal 200 karakter' }),
    description: z.string({ error: 'Isi deskripsi dulu' }).trim().min(1, { error: 'Isi deskripsi dulu' }),
    assigneeId: z.string({ error: 'Pilih siapa yang mengerjakan' }).min(1, { error: 'Pilih siapa yang mengerjakan' }),
    dueDate: z.iso.date({ error: 'Pilih tenggat' }),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH'], { error: 'Pilih prioritas' }),
  },
  { error: (issue) => (issue.code === 'unrecognized_keys' ? 'Isian ini tidak bisa dikirim di sini' : undefined) },
);

export const updateTaskSchema = createTaskSchema.partial();

/** `from` is the status the user was looking at, so a stale board is noticed (B-12). */
export const moveTaskSchema = z.object({ from: status('Status asal tidak dikenal'), to: status('Status tujuan tidak dikenal') });

export const taskFilterSchema = z.object({
  q: z.string().trim().optional(),
  status: status('Status tidak dikenal').optional(),
  assigneeId: z.string().optional(),
});
