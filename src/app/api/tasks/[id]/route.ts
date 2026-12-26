import { readBody, route } from '@/lib/api';
import { updateTaskSchema } from '@/schemas/task';
import { deleteTask, getTask, updateTask } from '@/services/tasks';

type Params = { id: string };

export const GET = route<Params>(({ user, params }) => getTask(user, params.id));

export const PATCH = route<Params>(async ({ user, params, request }) => updateTask(user, params.id, await readBody(request, updateTaskSchema)));

export const DELETE = route<Params>(({ user, params }) => deleteTask(user, params.id));
