import { route } from '@/lib/api';
import { deleteUser } from '@/services/users';

export const DELETE = route<{ id: string }>(({ user, params }) => deleteUser(user, params.id));
