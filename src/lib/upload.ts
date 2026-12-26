import { fileTooBig } from '@/services/attachments';
import { AppError } from './errors';
import { MAX_FILE_BYTES } from './files';

const MAX_BODY_BYTES = MAX_FILE_BYTES + 64 * 1024; // room for the form data around the file
const MAX_DRAIN_BYTES = 20 * 1024 * 1024;

/**
 * Reads one file from the form field "file". Bytes past the limit are thrown away, never kept in memory.
 * They are still read, because answering halfway cuts the connection and the browser would
 * show a network error instead of our 413. Past 20 MB we stop anyway.
 */
export async function readUpload(request: Request) {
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
    if (size <= MAX_BODY_BYTES) chunks.push(value);
    else chunks.length = 0;
    if (size > MAX_DRAIN_BYTES) {
      await reader.cancel();
      break;
    }
  }
  if (size > MAX_BODY_BYTES) throw fileTooBig();

  const form = await new Response(Buffer.concat(chunks), { headers: { 'content-type': request.headers.get('content-type') ?? '' } })
    .formData()
    .catch(() => null);
  const files = form?.getAll('file') ?? [];
  const [file] = files;
  if (files.length !== 1 || !(file instanceof File)) throw new AppError(422, 'NO_FILE', 'Pilih satu file dulu');
  return { name: file.name, bytes: Buffer.from(await file.arrayBuffer()) };
}
