import { toNextJsHandler } from 'better-auth/next-js';
import { auth } from '@/lib/auth';
import { MAX_JSON_BYTES, readBytes } from '@/lib/body';

const handler = toNextJsHandler(auth);

export const GET = handler.GET;

/** Better Auth has no size limit of its own, and anyone can call this without an account. */
export async function POST(request: Request) {
  const body = await readBytes(request, MAX_JSON_BYTES);
  if (!body) return Response.json({ code: 'BODY_TOO_BIG', message: 'Request body is too big' }, { status: 413 });
  return handler.POST(new Request(request.url, { method: 'POST', headers: request.headers, body: body.length ? body : undefined }));
}
