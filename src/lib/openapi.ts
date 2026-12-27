import { loginSchema, registerSchema } from '@/schemas/auth';
import { addMemberSchema, createProjectSchema, updateProjectSchema } from '@/schemas/project';
import { createTaskSchema, moveTaskSchema, taskFilterSchema, updateTaskSchema } from '@/schemas/task';
import { setRoleSchema } from '@/schemas/user';
import { z } from 'zod';
import { todayWib } from './dates';

/** What someone may send, straight from the schema the server checks with. */
function jsonSchema(schema: z.ZodType) {
  const result = z.toJSONSchema(schema, { io: 'input', target: 'openapi-3.0' });
  delete result.$schema; // not allowed inside an OpenAPI 3.0 document
  return result;
}

const ERRORS = {
  400: 'Isian ditolak Better Auth',
  401: 'Belum login',
  403: 'Bisa membuka datanya, tapi tidak punya hak untuk aksi ini',
  404: 'Data tidak ada, atau bukan anggota project-nya',
  409: 'Bentrok dengan data yang ada atau dengan perubahan orang lain',
  413: 'File lebih dari 2 MB, atau isian lebih dari 64 KB',
  422: 'Isian atau perpindahan status tidak valid',
  429: 'Terlalu banyak percobaan',
};
type ErrorCode = keyof typeof ERRORS;

type Operation = {
  tag: string;
  summary: string;
  description?: string;
  /** Status and meaning of the answer when it works. */
  ok: [status: number, text: string];
  errors?: ErrorCode[];
  body?: { schema: z.ZodType; example: object };
  query?: z.ZodObject;
  upload?: boolean;
  download?: boolean;
  /** Better Auth endpoints: open to everyone, with their own error shape. */
  isPublic?: boolean;
};

const AUTH = 'Akun', PROJECTS = 'Project', MEMBERS = 'Anggota', TASKS = 'Task', FILES = 'Lampiran', ADMIN = 'Admin';
const PARAM_HELP: Record<string, string> = { userId: 'ID user, ada di daftar anggota' };

function operations(): Record<string, Record<string, Operation>> {
  const project = { name: 'Website Kampus', description: 'Halaman profil jurusan' };
  const task = { title: 'Siapkan foto produk', description: 'Foto depan dan samping', assigneeId: 'ID user dari daftar anggota', dueDate: todayWib(), priority: 'MEDIUM' };
  const socialSchema = z.object({ provider: z.enum(['google']), callbackURL: z.string(), errorCallbackURL: z.string() });

  return {
    '/api/auth/sign-up/email': {
      post: { tag: AUTH, summary: 'Daftar', description: 'Akun baru selalu Member dan langsung masuk.', ok: [200, 'Akun dibuat, sesi disimpan di cookie'], errors: [400, 422, 429], body: { schema: registerSchema, example: { name: 'Fajar Nugroho', email: 'fajar@contoh.id', password: 'rahasia-123' } }, isPublic: true },
    },
    '/api/auth/sign-in/email': {
      post: { tag: AUTH, summary: 'Masuk', description: 'Mengganti sesi di browser ini. Pakai untuk mencoba hak akses role lain.', ok: [200, 'Berhasil, sesi disimpan di cookie'], errors: [400, 401, 429], body: { schema: loginSchema, example: { email: 'budi@contoh.id', password: 'otask-demo' } }, isPublic: true },
    },
    '/api/auth/sign-in/social': {
      post: { tag: AUTH, summary: 'Mulai masuk dengan Google', description: 'Menjawab alamat halaman Google. Buka alamat itu di browser yang sama untuk melanjutkan.', ok: [200, 'Alamat halaman Google'], errors: [404, 429], body: { schema: socialSchema, example: { provider: 'google', callbackURL: '/dashboard', errorCallbackURL: '/login' } }, isPublic: true },
    },
    '/api/auth/get-session': {
      get: { tag: AUTH, summary: 'Sesi yang sedang dipakai', ok: [200, 'User dan sesinya, atau null kalau belum masuk'], isPublic: true },
    },
    '/api/auth/sign-out': {
      post: { tag: AUTH, summary: 'Keluar', ok: [200, 'Sesi dihapus'], body: { schema: z.object({}), example: {} }, isPublic: true },
    },

    '/api/projects': {
      get: { tag: PROJECTS, summary: 'Daftar project', description: 'Member melihat project yang diikuti, Admin melihat semua.', ok: [200, 'Project beserta anggota dan jumlah task per status'] },
      post: { tag: PROJECTS, summary: 'Buat project', description: 'Pembuatnya jadi owner.', ok: [201, 'Project yang baru dibuat'], errors: [422], body: { schema: createProjectSchema, example: project } },
    },
    '/api/projects/{id}': {
      get: { tag: PROJECTS, summary: 'Detail project', ok: [200, 'Project, anggota, jumlah task dan file'], errors: [404] },
      patch: { tag: PROJECTS, summary: 'Ubah project', description: 'Owner dan Admin.', ok: [200, 'Project yang sudah diubah'], errors: [403, 404, 422], body: { schema: updateProjectSchema, example: project } },
      delete: { tag: PROJECTS, summary: 'Hapus project', description: 'Owner dan Admin. Task dan file di dalamnya ikut terhapus.', ok: [204, 'Terhapus'], errors: [403, 404] },
    },
    '/api/projects/{id}/members': {
      get: { tag: MEMBERS, summary: 'Daftar anggota', ok: [200, 'Anggota dan jumlah task-nya per status'], errors: [404] },
      post: { tag: MEMBERS, summary: 'Tambah anggota lewat email', description: 'Owner dan Admin. Emailnya harus sudah terdaftar.', ok: [201, 'User yang ditambahkan'], errors: [403, 404, 409, 422], body: { schema: addMemberSchema, example: { email: 'dewi@contoh.id' } } },
    },
    '/api/projects/{id}/members/{userId}': {
      delete: { tag: MEMBERS, summary: 'Keluarkan anggota', description: 'Owner dan Admin. Semua task-nya pindah ke owner.', ok: [200, 'Jumlah task yang pindah'], errors: [403, 404, 409, 422] },
    },
    '/api/projects/{id}/tasks': {
      get: { tag: TASKS, summary: 'Cari dan filter task', description: 'Semua filter bisa digabung. Urut dari tenggat terdekat.', ok: [200, 'Daftar task'], errors: [404, 422], query: taskFilterSchema },
      post: { tag: TASKS, summary: 'Buat task', description: 'Selalu mulai dari To Do. Tenggat paling cepat hari ini (WIB).', ok: [201, 'Task yang baru dibuat'], errors: [404, 422], body: { schema: createTaskSchema, example: task } },
    },
    '/api/tasks/{id}': {
      get: { tag: TASKS, summary: 'Detail task', ok: [200, 'Task beserta lampirannya'], errors: [404] },
      patch: { tag: TASKS, summary: 'Ubah task', description: 'Kirim hanya isian yang berubah. Status tidak bisa diubah di sini.', ok: [200, 'Task yang sudah diubah'], errors: [404, 422], body: { schema: updateTaskSchema, example: { title: 'Judul baru' } } },
      delete: { tag: TASKS, summary: 'Hapus task', description: 'Filenya ikut terhapus.', ok: [204, 'Terhapus'], errors: [404] },
    },
    '/api/tasks/{id}/status': {
      patch: { tag: TASKS, summary: 'Pindah status', description: 'Satu langkah, maju atau mundur. `from` adalah status yang sedang dilihat. Kalau orang lain sudah memindahkannya, jawabannya 409 dan menyebut namanya.', ok: [200, 'Status yang baru'], errors: [404, 409, 422], body: { schema: moveTaskSchema, example: { from: 'TODO', to: 'IN_PROGRESS' } } },
    },
    '/api/tasks/{id}/attachments': {
      post: { tag: FILES, summary: 'Unggah satu file', description: 'PDF, PNG, JPG, atau DOCX, maksimal 2 MB. Jenisnya diperiksa dari isi file.', ok: [201, 'Lampiran yang tersimpan'], errors: [404, 413, 422], upload: true },
    },
    '/api/attachments/{id}/download': {
      get: { tag: FILES, summary: 'Unduh file', ok: [200, 'Isi file'], errors: [404], download: true },
    },
    '/api/attachments/{id}': {
      delete: { tag: FILES, summary: 'Hapus file', ok: [204, 'Terhapus'], errors: [404] },
    },

    '/api/admin/users': {
      get: { tag: ADMIN, summary: 'Daftar user', description: 'Hanya Admin.', ok: [200, 'User, project miliknya, dan task yang dia pegang'], errors: [403] },
    },
    '/api/admin/users/{id}/role': {
      patch: { tag: ADMIN, summary: 'Ubah role', description: 'Hanya Admin. Admin terakhir tidak bisa diturunkan.', ok: [200, 'User dengan role barunya'], errors: [403, 404, 422], body: { schema: setRoleSchema, example: { role: 'ADMIN' } } },
    },
    '/api/admin/users/{id}': {
      delete: { tag: ADMIN, summary: 'Hapus user', description: 'Hanya Admin. Ditolak kalau user masih punya project. Task-nya pindah ke owner project.', ok: [204, 'Terhapus'], errors: [403, 404, 409, 422] },
    },

    '/api/openapi': {
      get: { tag: 'Dokumentasi', summary: 'Spesifikasi OpenAPI ini', ok: [200, 'Dokumen OpenAPI 3.0'] },
    },
  };
}

const file = { type: 'string', format: 'binary' };

function describeOperation(path: string, op: Operation) {
  const [okStatus, okText] = op.ok;
  const errors: ErrorCode[] = [...(op.isPublic ? [] : [401 as const]), ...(op.body ? [413 as const] : []), ...(op.errors ?? [])];
  const errorSchema = { $ref: `#/components/schemas/${op.isPublic ? 'AuthError' : 'Error'}` };
  const parameters = [
    ...[...path.matchAll(/\{(\w+)\}/g)].map(([, name]) => ({ name, in: 'path', required: true, description: PARAM_HELP[name], schema: { type: 'string' } })),
    ...Object.entries(op.query?.shape ?? {}).map(([name, schema]) => ({ name, in: 'query', schema: jsonSchema(schema as z.ZodType) })),
  ];
  return {
    tags: [op.tag],
    summary: op.summary,
    description: op.description,
    security: op.isPublic ? [] : undefined,
    parameters,
    requestBody: op.upload
      ? { required: true, content: { 'multipart/form-data': { schema: { type: 'object', required: ['file'], properties: { file } } } } }
      : op.body && { required: true, content: { 'application/json': { schema: jsonSchema(op.body.schema), example: op.body.example } } },
    responses: {
      [okStatus]: { description: okText, ...(op.download ? { content: { 'application/octet-stream': { schema: file } } } : okStatus !== 204 && { content: { 'application/json': {} } }) },
      ...Object.fromEntries(errors.map((code) => [code, { description: ERRORS[code], content: { 'application/json': { schema: errorSchema } } }])),
    },
  };
}

/** Read by the Swagger page. tests/openapi.test.ts fails when an endpoint is missing here. */
export function buildOpenApi() {
  const text = { type: 'string' };
  return {
    openapi: '3.0.3',
    info: {
      title: 'Otask API',
      version: '1.0.0',
      description: 'Setiap permintaan memakai sesi login di browser ini, jadi hak aksesnya sama dengan akun yang sedang masuk. Perubahan yang dikirim dari sini benar-benar tersimpan. Untuk mencoba role lain, jalankan **Masuk** di bagian Akun.',
    },
    servers: [{ url: '/' }],
    security: [{ session: [] }],
    paths: Object.fromEntries(Object.entries(operations()).map(([path, methods]) => [
      path,
      Object.fromEntries(Object.entries(methods).map(([method, op]) => [method, describeOperation(path, op)])),
    ])),
    components: {
      securitySchemes: { session: { type: 'apiKey', in: 'cookie', name: 'better-auth.session_token', description: 'Diisi otomatis saat masuk' } },
      schemas: {
        Error: {
          type: 'object',
          properties: { error: { type: 'object', required: ['code', 'message'], properties: { code: text, message: text, fields: { type: 'object', additionalProperties: text, description: 'Pesan per isian yang salah' } } } },
        },
        AuthError: { type: 'object', properties: { code: text, message: text } },
      },
    },
  };
}
