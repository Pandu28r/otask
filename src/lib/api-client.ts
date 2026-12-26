type Result<T> = { ok: true; data: T } | { ok: false; status: number; message: string; fields?: Record<string, string> };

/** Calls our own API from the browser. Never throws: status 0 means the request did not get through. */
export async function api<T = undefined>(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, body?: unknown): Promise<Result<T>> {
  try {
    const response = await fetch(`/api${path}`, {
      method,
      // For a file, the browser writes the content type itself
      headers: body === undefined || body instanceof FormData ? undefined : { 'content-type': 'application/json' },
      body: body === undefined || body instanceof FormData ? body : JSON.stringify(body),
    });
    // Signed out in the meantime
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (response.status === 401) window.location.assign('/login');
    const data = response.status === 204 ? undefined : await response.json();
    if (response.ok) return { ok: true, data };
    return { ok: false, status: response.status, message: data.error.message, fields: data.error.fields };
  } catch {
    return { ok: false, status: 0, message: 'Tidak bisa terhubung. Periksa koneksi internet, lalu coba lagi.' };
  }
}
