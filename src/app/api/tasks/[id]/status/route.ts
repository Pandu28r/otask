import { readBody, route } from '@/lib/api';
import { moveTaskSchema } from '@/schemas/task';
import { moveTask } from '@/services/tasks';

export const PATCH = route<{ id: string }>(async ({ user, params, request }) => moveTask(user, params.id, await readBody(request, moveTaskSchema)));
