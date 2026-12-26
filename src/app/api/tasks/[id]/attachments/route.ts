import { route } from '@/lib/api';
import { readUpload } from '@/lib/upload';
import { addAttachment, deleteAttachment } from '@/services/attachments';

export const POST = route<{ id: string }>(async ({ user, params, request }) => {
  const file = await readUpload(request);
  const saved = await addAttachment(user, params.id, file);
  // Cancelled or cut off after the last byte: the browser counts this as not uploaded, so a retry must not double it
  if (request.signal.aborted) return deleteAttachment(user, saved.id);
  return Response.json(saved, { status: 201 });
});
