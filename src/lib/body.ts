import { AppError } from './errors';

/** Far above the longest form: a 5,000 character description is at most 30 KB of JSON. */
export const MAX_JSON_BYTES = 64 * 1024;
const MAX_DRAIN_BYTES = 20 * 1024 * 1024;

/**
 * Reads a request body, or gives null when it is over the limit. Bytes past the limit are thrown away,
 * never kept in memory. They are still read, because answering halfway cuts the connection and the
 * browser would show a network error instead of our 413. Past 20 MB we stop anyway.
 */
export async function readBytes(request: Request, max: number): Promise<Buffer<ArrayBuffer> | null> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read().catch(() => {
      // The user cancelled or lost the connection. Nobody sees this answer, and it is not a server error
      throw new AppError(422, 'UPLOAD_STOPPED', 'Unggahan terhenti');
    });
    if (done) break;
    size += value.length;
    if (size <= max) chunks.push(value);
    else chunks.length = 0;
    if (size > MAX_DRAIN_BYTES) {
      await reader.cancel();
      break;
    }
  }
  return size > max ? null : Buffer.concat(chunks);
}
