import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Uploaded files, in a private folder outside public/. The name on disk is random:
 * the name the user gave is only shown, never used as a path.
 */
const pathOf = (key: string) => path.join(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || './storage', key);

export async function saveFile(bytes: Buffer) {
  const key = randomUUID();
  await mkdir(path.dirname(pathOf(key)), { recursive: true });
  await writeFile(pathOf(key), bytes);
  return key;
}

/** Null when the file is gone from disk. */
export async function loadFile(key: string) {
  try {
    return await readFile(pathOf(key));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

/** Runs after the rows are gone, so a failure here must not undo or fail the request. */
export async function removeFiles(keys: string[]) {
  for (const key of keys) await rm(pathOf(key), { force: true }).catch((error) => console.error('Could not remove file', key, error));
}
