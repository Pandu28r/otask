import { readBody, route } from '@/lib/api';
import { createTaskSchema, taskFilterSchema } from '@/schemas/task';
import { createTask, listTasks } from '@/services/tasks';

type Params = { id: string };

export const GET = route<Params>(({ user, params, request }) => {
  const filter = taskFilterSchema.parse(Object.fromEntries(new URL(request.url).searchParams));
  return listTasks(user, params.id, filter);
});

export const POST = route<Params>(async ({ user, params, request }) => {
  const input = await readBody(request, createTaskSchema);
  return Response.json(await createTask(user, params.id, input), { status: 201 });
});
