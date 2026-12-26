import { route } from '@/lib/api';
import { removeMember } from '@/services/members';

export const DELETE = route<{ id: string; userId: string }>(({ user, params }) => removeMember(user, params.id, params.userId));
