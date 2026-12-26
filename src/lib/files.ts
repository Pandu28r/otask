/** Shared by the browser and the server. The browser only checks early; the server looks at the real content. */
export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const ACCEPTED_FILES = '.pdf,.png,.jpg,.jpeg,.docx';

export const FILE_ERROR = {
  tooBig: 'Ukuran file maksimal 2 MB',
  empty: 'File ini kosong',
  type: 'Jenis file ini tidak didukung',
};

export type FileKind = 'pdf' | 'png' | 'jpg' | 'docx';

export function fileKind(name: string): FileKind | null {
  const ending = name.toLowerCase().match(/\.(pdf|png|jpe?g|docx)$/)?.[1];
  return ending === 'jpeg' ? 'jpg' : ((ending as FileKind | undefined) ?? null);
}

export function checkFile(file: { name: string; size: number }) {
  if (!fileKind(file.name)) return FILE_ERROR.type;
  if (file.size > MAX_FILE_BYTES) return FILE_ERROR.tooBig;
  if (file.size === 0) return FILE_ERROR.empty;
}

/** "1,6 MB", or "12 KB" for small files */
export function formatSize(bytes: number) {
  const megabytes = bytes / 1024 / 1024;
  if (megabytes < 0.1) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${megabytes.toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB`;
}
