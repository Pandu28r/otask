type Result<T> = { ok: true; data: T } | { ok: false; status: number; message: string; fields?: Record<string, string> };

/** Calls our own API from the browser. Never throws: status 0 means the request did not get through. */
export async function api<T = undefined>(method: 'POST' | 'PATCH' | 'DELETE', path: string, body?: unknown): Promise<Result<T>> {
  try {
    const response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = response.status === 204 ? undefined : await response.json();
    if (response.ok) return { ok: true, data };
    return { ok: false, status: response.status, message: data.error.message, fields: data.error.fields };
  } catch {
    return { ok: false, status: 0, message: 'Tidak bisa terhubung. Periksa koneksi internet, lalu coba lagi.' };
  }
}
