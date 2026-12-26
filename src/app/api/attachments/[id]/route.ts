import { route } from '@/lib/api';
import { deleteAttachment } from '@/services/attachments';

export const DELETE = route<{ id: string }>(({ user, params }) => deleteAttachment(user, params.id));
