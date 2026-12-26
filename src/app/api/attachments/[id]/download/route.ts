import { route } from '@/lib/api';
import { readAttachment } from '@/services/attachments';

/** encodeURIComponent leaves these alone, but the header format does not allow them. */
const encodeName = (name: string) => encodeURIComponent(name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

export const GET = route<{ id: string }>(async ({ user, params }) => {
  const { name, mimeType, bytes } = await readAttachment(user, params.id);
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': mimeType,
      'Content-Length': String(bytes.length),
      // Always a download, never shown inside the app
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeName(name)}`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    },
  });
});
