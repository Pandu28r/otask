import { route } from '@/lib/api';
import { listUsers } from '@/services/users';

export const GET = route(({ user }) => listUsers(user));
