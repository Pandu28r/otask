type Result<T> = { ok: true; data: T } | { ok: false; status: number; message: string; fields?: Record<string, string> };

/** Signed out in the meantime. A full load, so nothing of the old session stays in memory. */
// eslint-disable-next-line @next/next/no-location-assign-relative-destination
const toLogin = () => window.location.assign('/login');

/** Calls our own API from the browser. Never throws: status 0 means the request did not get through. */
export async function api<T = undefined>(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, body?: unknown): Promise<Result<T>> {
  try {
    const response = await fetch(`/api${path}`, {
      method,
      // For a file, the browser writes the content type itself
      headers: body === undefined || body instanceof FormData ? undefined : { 'content-type': 'application/json' },
      body: body === undefined || body instanceof FormData ? body : JSON.stringify(body),
    });
    if (response.status === 401) toLogin();
    const data = response.status === 204 ? undefined : await response.json();
    if (response.ok) return { ok: true, data };
    return { ok: false, status: response.status, message: data.error.message, fields: data.error.fields };
  } catch {
    return { ok: false, status: 0, message: 'Tidak bisa terhubung. Periksa koneksi internet, lalu coba lagi.' };
  }
}

/** Same answers as api(), with progress. fetch cannot report how much is sent, XMLHttpRequest can. */
export function uploadFile<T>(path: string, file: File, onProgress: (percent: number) => void) {
  const request = new XMLHttpRequest();
  const result = new Promise<Result<T>>((resolve) => {
    const failed = () => resolve({ ok: false, status: 0, message: 'Tidak bisa terhubung. Periksa koneksi internet, lalu coba lagi.' });
    request.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    request.onerror = failed;
    request.onabort = failed;
    request.onload = () => {
      if (request.status === 401) toLogin();
      try {
        const data = JSON.parse(request.responseText);
        resolve(request.status < 300 ? { ok: true, data } : { ok: false, status: request.status, message: data.error.message });
      } catch {
        resolve({ ok: false, status: 500, message: 'Server bermasalah. Coba lagi sebentar.' });
      }
    };
    const body = new FormData();
    body.append('file', file);
    request.open('POST', `/api${path}`);
    request.send(body);
  });
  return { result, stop: () => request.abort() };
}
