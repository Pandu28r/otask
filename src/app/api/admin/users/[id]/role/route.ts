import { readBody, route } from '@/lib/api';
import { setRoleSchema } from '@/schemas/user';
import { setRole } from '@/services/users';

export const PATCH = route<{ id: string }>(async ({ user, params, request }) => {
  const { role } = await readBody(request, setRoleSchema);
  return setRole(user, params.id, role);
});
