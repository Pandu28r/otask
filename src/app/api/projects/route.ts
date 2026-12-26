import { readBody, route } from '@/lib/api';
import { createProjectSchema } from '@/schemas/project';
import { createProject, listProjects } from '@/services/projects';

export const GET = route(({ user }) => listProjects(user));

export const POST = route(async ({ user, request }) => {
  const input = await readBody(request, createProjectSchema);
  return Response.json(await createProject(user, input), { status: 201 });
});
