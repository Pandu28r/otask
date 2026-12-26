import { readBody, route } from '@/lib/api';
import { updateProjectSchema } from '@/schemas/project';
import { deleteProject, getProject, updateProject } from '@/services/projects';

type Params = { id: string };

export const GET = route<Params>(({ user, params }) => getProject(user, params.id));

export const PATCH = route<Params>(async ({ user, params, request }) => updateProject(user, params.id, await readBody(request, updateProjectSchema)));

export const DELETE = route<Params>(({ user, params }) => deleteProject(user, params.id));
