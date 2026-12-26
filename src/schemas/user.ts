import { z } from 'zod';

export const setRoleSchema = z.object({ role: z.enum(['ADMIN', 'MEMBER'], { error: 'Pilih role Admin atau Member' }) });
