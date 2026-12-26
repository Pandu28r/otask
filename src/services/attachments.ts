import { db } from '@/lib/db';
import { AppError, notFound } from '@/lib/errors';
import type { CurrentUser } from '@/lib/session';
import { loadFile, removeFiles, saveFile } from '@/lib/storage';
import { getAttachmentFor, getTaskFor } from './access';

export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const fileTooBig = () => new AppError(413, 'FILE_TOO_BIG', 'Ukuran file maksimal 2 MB');

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const EXTENSIONS: Record<string, string[]> = {
  'application/pdf': ['.pdf'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  [DOCX]: ['.docx'],
};

/** Looks at the bytes, never at the file name or the type sent by the browser. */
export function detectType(bytes: Buffer): string | null {
  const starts = (...expected: number[]) => expected.every((byte, i) => bytes[i] === byte);
  if (bytes.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf';
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  if (starts(0xff, 0xd8, 0xff)) return 'image/jpeg';
  // DOCX is a zip that contains word/document.xml. File names are stored uncompressed.
  if (starts(0x50, 0x4b, 0x03, 0x04) && bytes.includes('[Content_Types].xml') && bytes.includes('word/document.xml')) return DOCX;
  return null;
}

/** For display and download only. The ending always fits the real content: "a.exe" holding a PDF becomes "a.exe.pdf". */
export function cleanName(name: string, mimeType: string) {
  const base = (name.split(/[\\/]/).pop() ?? '').replace(/[\p{Cc}\p{Cf}]/gu, '').trim() || 'file';
  const [extension] = EXTENSIONS[mimeType];
  const fits = EXTENSIONS[mimeType].some((ending) => base.toLowerCase().endsWith(ending));
  const letters = [...base];
  if (fits && letters.length <= 200) return base;
  return letters.slice(0, 200).join('') + extension;
}

export async function addAttachment(user: CurrentUser, taskId: string, file: { name: string; bytes: Buffer }) {
  const { task } = await getTaskFor(user, taskId);
  if (file.bytes.length > MAX_FILE_BYTES) throw fileTooBig();
  if (file.bytes.length === 0) throw new AppError(422, 'EMPTY_FILE', 'File ini kosong');
  const mimeType = detectType(file.bytes);
  if (!mimeType) throw new AppError(422, 'FILE_TYPE', 'Jenis file ini tidak didukung');

  const storageKey = await saveFile(file.bytes);
  try {
    return await db.attachment.create({
      data: { taskId: task.id, uploadedById: user.id, originalName: cleanName(file.name, mimeType), storageKey, mimeType, sizeBytes: file.bytes.length },
      select: { id: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true, uploadedBy: { select: { id: true, name: true } } },
    });
  } catch (error) {
    await removeFiles([storageKey]);
    throw error;
  }
}

export async function readAttachment(user: CurrentUser, attachmentId: string) {
  const { attachment } = await getAttachmentFor(user, attachmentId);
  const bytes = await loadFile(attachment.storageKey);
  if (!bytes) throw notFound();
  return { name: attachment.originalName, mimeType: attachment.mimeType, bytes };
}

export async function deleteAttachment(user: CurrentUser, attachmentId: string) {
  const { attachment } = await getAttachmentFor(user, attachmentId);
  await db.attachment.delete({ where: { id: attachment.id } });
  await removeFiles([attachment.storageKey]);
}
