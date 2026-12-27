import { fileTooBig } from '@/services/attachments';
import { readBytes } from './body';
import { AppError } from './errors';
import { MAX_FILE_BYTES } from './files';

const MAX_BODY_BYTES = MAX_FILE_BYTES + 64 * 1024; // room for the form data around the file

/** Reads one file from the form field "file". */
export async function readUpload(request: Request) {
  const body = await readBytes(request, MAX_BODY_BYTES);
  if (!body) throw fileTooBig();

  const form = await new Response(body, { headers: { 'content-type': request.headers.get('content-type') ?? '' } })
    .formData()
    .catch(() => null);
  const files = form?.getAll('file') ?? [];
  const [file] = files;
  if (files.length !== 1 || !(file instanceof File)) throw new AppError(422, 'NO_FILE', 'Pilih satu file dulu');
  return { name: file.name, bytes: Buffer.from(await file.arrayBuffer()) };
}
