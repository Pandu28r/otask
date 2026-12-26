import { route } from '@/lib/api';
import { readUpload } from '@/lib/upload';
import { addAttachment } from '@/services/attachments';

export const POST = route<{ id: string }>(async ({ user, params, request }) => {
  const file = await readUpload(request);
  return Response.json(await addAttachment(user, params.id, file), { status: 201 });
});
