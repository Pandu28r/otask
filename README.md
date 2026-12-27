# Otask

Aplikasi manajemen project dan task tim: siapa mengerjakan apa, sudah sampai mana, dan kapan tenggatnya.

- **Project dan anggota.** Pembuat project jadi owner dan menambah anggota lewat email.
- **Board task.** Tiga status (To Do, In Progress, Done), pencarian, dan filter status serta assignee.
- **Lampiran.** PDF, PNG, JPG, dan DOCX sampai 2 MB, hanya bisa diunduh anggota project.
- **Dua role.** Member dan Admin. Admin melihat semua project dan mengelola user.
- **Masuk** dengan email dan password, atau dengan Google.
- **Dokumentasi API** yang bisa langsung dicoba di `/api-docs`.

**[Laporan pengujian](laporan/README.md)** berisi 115 screenshot: setiap halaman saat berhasil, ditolak, kosong, loading, dan error, di laptop dan HP.

## Daftar isi

1. [Tampilan](#tampilan)
2. [Menjalankan di komputer sendiri](#menjalankan-di-komputer-sendiri)
3. [Akun demo](#akun-demo)
4. [Isi `.env`](#isi-env)
5. [Arsitektur](#arsitektur)
6. [Alur sistem](#alur-sistem)
7. [ERD](#erd)
8. [Hak akses](#hak-akses)
9. [Keamanan](#keamanan)
10. [API](#api)
11. [Uji otomatis](#uji-otomatis)
12. [Batasan](#batasan)

## Tampilan

Semua gambar memakai data dari seeder. Gambar lengkapnya ada di [laporan pengujian](laporan/README.md).

**Halaman masuk**

![Halaman masuk dengan email, password, dan tombol Google](public/screenshots/login.png)

**Board task di laptop**

![Board Website Katalog UMKM dengan tiga kolom status](public/screenshots/board-laptop.png)

**Detail task**

![Detail task Halaman detail produk beserta lampirannya](public/screenshots/detail-task.png)

**Board task di HP**

<img src="public/screenshots/board-hp.png" alt="Board Website Katalog UMKM di layar HP" width="320">

## Menjalankan di komputer sendiri

Ada dua cara. Hasilnya sama, jadi pilih salah satu.

| | Cara 1: dengan Docker | Cara 2: tanpa Docker |
|---|---|---|
| Yang harus terpasang | Git dan Docker | Git, Node.js 24 (atau 22.13 ke atas di versi 22), dan PostgreSQL 16 |
| Paket npm, `.env`, dan tabel | Disiapkan otomatis | Disiapkan sendiri lewat perintah di bawah |

Kedua cara dimulai dengan mengambil kodenya:

```bash
git clone https://github.com/Pandu28r/otask.git
cd otask
```

### Cara 1: dengan Docker

**1. Jalankan database dan aplikasi**

```bash
docker compose up
```

Perintah ini membuat `.env` beserta kunci rahasianya, memasang paket npm, membuat tabel, lalu menjalankan aplikasi. Pertama kali butuh beberapa menit, dan selama memasang paket terminalnya diam. Tunggu sampai muncul tulisan `Ready`, dan biarkan terminalnya terbuka.

**2. Isi data demo**, dari terminal kedua di folder yang sama:

```bash
docker compose exec app npx prisma db seed
```

**3. Buka http://localhost:3000**, lalu masuk dengan salah satu [akun demo](#akun-demo).

Perintah lain yang berguna:

| Perintah | Fungsi |
|---|---|
| `docker compose up -d` | Menjalankan di latar belakang |
| `docker compose logs -f app` | Melihat log aplikasi |
| `docker compose exec app npm test` | Menjalankan uji otomatis |
| `docker compose restart app` | Memuat ulang setelah `.env` atau `package-lock.json` berubah |
| `docker compose down` | Menghentikan semuanya. Data tetap tersimpan |

### Cara 2: tanpa Docker

**1. Pasang paket npm**

```bash
npm install
```

**2. Siapkan `.env`**

```bash
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Salin hasil perintah kedua ke `BETTER_AUTH_SECRET` di `.env`. Isian lain sudah bisa dipakai apa adanya.

**3. Buat user dan database PostgreSQL**

Buka `psql` sebagai superuser, misalnya dengan `sudo -u postgres psql` di Linux atau `psql -U postgres` di Windows dan macOS, lalu jalankan:

```sql
CREATE ROLE otask LOGIN PASSWORD 'otask';
CREATE DATABASE otask OWNER otask;
CREATE DATABASE otask_test OWNER otask;
```

`otask` dipakai aplikasi, `otask_test` hanya untuk uji otomatis. Belum punya PostgreSQL? Databasenya saja bisa lewat Docker dengan `docker compose up -d --wait db`, dan langkah ini dilewati.

**4. Buat tabel dan isi data demo**

```bash
npx prisma generate         # membuat Prisma Client
npx prisma migrate deploy   # membuat tabel
npx prisma db seed          # mengisi data demo
```

**5. Jalankan**

```bash
npm run dev
```

Buka http://localhost:3000, lalu masuk dengan salah satu [akun demo](#akun-demo). Untuk mode production, ganti langkah ini dengan `npm run build` lalu `npm start`.

### Kalau ada masalah

| Masalah | Solusi |
|---|---|
| Port 5432 sudah dipakai (database lewat Docker) | Isi `DB_PORT=5433` di `.env`. Untuk cara 2, ganti juga port di `DATABASE_URL` |
| Port 3000 sudah dipakai, cara 1 | Isi `APP_PORT=3001` dan `BETTER_AUTH_URL="http://localhost:3001"` di `.env` |
| Port 3000 sudah dipakai, cara 2 | Jalankan `npm run dev -- -p 3001` dan isi `BETTER_AUTH_URL="http://localhost:3001"` di `.env` |
| Pindah dari satu cara ke cara lain | Hentikan dulu yang sedang jalan, karena keduanya memakai port 3000 |
| Login ditolak dengan "Terlalu banyak percobaan" | Tunggu sekitar 10 detik |

Kalau `.env` belum ada, buat dulu dengan `cp .env.example .env` sebelum mengubah isinya. Di cara 1, `BETTER_AUTH_SECRET` yang kosong tetap diisi otomatis.

## Akun demo

Password semua akun: `otask-demo`

| Nama | Email | Role | Project |
|---|---|---|---|
| Andi Pratama | `andi@contoh.id` | Admin | Owner Website Katalog UMKM |
| Budi Santoso | `budi@contoh.id` | Member | Owner Aplikasi Absensi Lab, anggota Website Katalog UMKM |
| Citra Lestari | `citra@contoh.id` | Member | Anggota kedua project |
| Dewi Anggraini | `dewi@contoh.id` | Member | Anggota Website Katalog UMKM |

Seeder juga membuat task di setiap status dan contoh lampiran. Perintah seeder boleh dijalankan berulang: akun dan dua project demo kembali ke keadaan awal, data lain tidak disentuh.

## Isi `.env`

| Nama | Wajib | Keterangan |
|---|---|---|
| `DATABASE_URL` | Ya | Alamat PostgreSQL. Nilai bawaannya untuk cara 2. Di cara 1, `compose.yaml` yang mengaturnya |
| `DB_PORT` | Tidak | Port PostgreSQL dari Docker, kalau 5432 sudah dipakai |
| `APP_PORT` | Tidak | Port aplikasi di cara 1, kalau 3000 sudah dipakai |
| `BETTER_AUTH_SECRET` | Ya | Kunci rahasia untuk cookie sesi dan enkripsi token Google. Di cara 1 dibuat otomatis |
| `BETTER_AUTH_URL` | Ya | Alamat aplikasi |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Tidak | Login Google. Kalau salah satunya kosong, tombolnya tampil tapi tidak aktif, dan fitur lain tetap jalan |
| `UPLOAD_DIR` | Tidak | Folder privat untuk file lampiran, bawaannya `./storage` |

**Mengaktifkan login Google**

1. Di [Google Cloud Console](https://console.cloud.google.com/), buat OAuth client dengan jenis **Web application**.
2. Isi **Authorized JavaScript origins** dengan `http://localhost:3000`.
3. Isi **Authorized redirect URIs** dengan `http://localhost:3000/api/auth/callback/google`.
4. Selama statusnya **Testing**, daftarkan email yang akan dipakai sebagai **Test user**.
5. Salin Client ID dan Client Secret ke `.env`, lalu jalankan ulang aplikasi.

## Arsitektur

Satu aplikasi Next.js berisi tampilan dan API. Semua aturan bisnis ada di satu lapisan, yaitu service, sehingga halaman dan API selalu memakai aturan yang sama.

```mermaid
flowchart LR
  B[Browser] -->|buka halaman| P[Halaman<br/>Server Component]
  B -->|simpan, ubah, hapus| R[Route Handler<br/>cek sesi dan isian]
  B -->|masuk, daftar, Google| A[Better Auth]
  P --> S[Service<br/>hak akses dan aturan bisnis]
  R --> S
  S --> D[(PostgreSQL)]
  S --> F[/Folder file privat/]
  A --> D
```

| Bagian | Teknologi |
|---|---|
| Tampilan dan API | Next.js 16 (App Router), React 19, TypeScript |
| Gaya | Tailwind CSS 4, komponen shadcn/ui yang disesuaikan |
| Database | PostgreSQL 16, Prisma 7 |
| Login | Better Auth, password di-hash dengan argon2id |
| Validasi | Zod, dipakai bersama oleh form, API, dan Swagger |
| Uji | Vitest, langsung ke PostgreSQL |

```text
prisma/            skema, migration, dan seeder
src/
  app/
    (auth)/        halaman masuk dan daftar
    (app)/         dashboard, board, detail task, anggota, kelola user
    api/           Route Handler
    api-docs/      halaman Swagger
  components/      komponen tampilan
  schemas/         aturan isian (Zod)
  services/        hak akses dan aturan bisnis
  lib/             sesi, format error, tanggal, penyimpanan file, OpenAPI
  proxy.ts         mengalihkan pengunjung tanpa cookie sesi ke /login
tests/             uji otomatis
```

**Yang terjadi di setiap permintaan API**

1. `route()` memeriksa sesi. Belum masuk dijawab 401.
2. Isian diperiksa dengan skema Zod. Yang salah dijawab 422 beserta pesan per isian.
3. Service memeriksa hak akses ke data itu, lalu menjalankan aturan bisnisnya.
4. Error diubah menjadi satu bentuk JSON: `{ "error": { "code", "message", "fields" } }`.

`proxy.ts` hanya mempercepat pengalihan ke `/login`. Pengamannya tetap pemeriksaan sesi di setiap halaman dan endpoint. Role dibaca dari database di setiap permintaan, jadi perubahan role langsung berlaku tanpa login ulang.

## Alur sistem

### Status task

```mermaid
stateDiagram-v2
  direction LR
  state "To Do" as TODO
  state "In Progress" as PROG
  state "Done" as DONE
  [*] --> TODO
  TODO --> PROG: Mulai
  PROG --> DONE: Selesai
  PROG --> TODO: Batal mulai
  DONE --> PROG: Buka lagi
```

Status pindah satu langkah, maju atau mundur, dan hanya lewat `PATCH /api/tasks/:id/status`. Form ubah task tidak bisa mengganti status.

### Dua orang memindahkan task yang sama

```mermaid
sequenceDiagram
  actor Budi
  actor Citra
  participant API
  participant DB as PostgreSQL
  Budi->>API: pindahkan dari To Do ke In Progress
  API->>DB: ubah kalau statusnya masih To Do
  DB-->>API: 1 baris berubah
  API-->>Budi: 200
  Citra->>API: pindahkan dari To Do ke In Progress
  API->>DB: ubah kalau statusnya masih To Do
  DB-->>API: 0 baris berubah
  API-->>Citra: 409, Budi lebih dulu memindahkan ini
```

Pemeriksaan dan perubahan terjadi dalam satu perintah SQL, jadi perubahan orang lain tidak tertimpa diam-diam.

### Unggah dan unduh file

1. Server memeriksa bahwa pengirimnya boleh membuka task itu.
2. Ukuran dibatasi 2 MB. Jenis file dikenali dari isinya, bukan dari nama atau jenis yang dikirim browser.
3. File disimpan di folder privat dengan nama acak. Database hanya menyimpan keterangannya.
4. Unduhan selalu lewat API yang memeriksa hak akses. Tidak ada tautan publik.

### Masuk dengan Google

Google mengembalikan pengguna ke server dengan kode sekali pakai, lalu server menukarnya dengan identitas pengguna. Email baru otomatis menjadi akun Member. Email yang sudah punya akun password ditolak dan tidak digabung, karena pendaftaran dengan password tidak memverifikasi kepemilikan email.

### Anggota keluar atau akunnya dihapus

Semua task yang dia pegang pindah ke owner project dalam satu transaksi, jadi setiap task selalu punya penanggung jawab. User yang masih memiliki project tidak bisa dihapus.

## ERD

```mermaid
erDiagram
  users ||--o{ sessions : "punya"
  users ||--o{ accounts : "masuk lewat"
  users ||--o{ projects : "memiliki"
  users ||--o{ project_members : "ikut"
  projects ||--|{ project_members : "beranggotakan"
  projects ||--o{ tasks : "berisi"
  project_members ||--o{ tasks : "mengerjakan"
  tasks ||--o{ attachments : "punya"
  users |o--o{ tasks : "membuat"
  users |o--o{ tasks : "memindahkan"
  users |o--o{ attachments : "mengunggah"

  users {
    text id PK
    text name
    text email UK
    boolean email_verified
    text image
    user_role role "ADMIN, MEMBER"
  }
  sessions {
    text id PK
    text user_id FK
    text token UK
    timestamptz expires_at
    text ip_address
    text user_agent
  }
  accounts {
    text id PK
    text user_id FK
    text provider_id "credential, google"
    text account_id
    text password "hash argon2id"
    text access_token "terenkripsi"
    text refresh_token "terenkripsi"
    text id_token
    timestamptz access_token_expires_at
    timestamptz refresh_token_expires_at
    text scope
  }
  projects {
    uuid id PK
    text owner_id FK
    varchar name
    text description
  }
  project_members {
    uuid project_id PK, FK
    text user_id PK, FK
    timestamptz joined_at
  }
  tasks {
    uuid id PK
    uuid project_id FK
    text assignee_id FK
    text created_by FK
    varchar title
    text description
    task_status status "TODO, IN_PROGRESS, DONE"
    task_priority priority "LOW, MEDIUM, HIGH"
    date due_date
    text status_changed_by FK
    timestamptz status_changed_at
  }
  attachments {
    uuid id PK
    uuid task_id FK
    text uploaded_by FK
    varchar original_name
    text storage_key UK
    text mime_type
    integer size_bytes
  }
  verifications {
    text id PK
    text identifier
    text value
    timestamptz expires_at
  }
```

`sessions`, `accounts`, dan `verifications` dibutuhkan Better Auth. `verifications` berdiri sendiri dan menyimpan data sementara saat login Google. Kolom `created_at` dan `updated_at` tidak digambar.

**Keputusan desain**

| Keputusan | Alasan |
|---|---|
| Assignee menunjuk ke `project_members`, bukan ke `users` | Database sendiri yang menolak assignee dari luar project |
| Owner dicatat hanya di `projects.owner_id` | Tidak mungkin ada dua owner |
| Owner juga punya baris di `project_members` | Owner bisa jadi assignee, dan cek keanggotaan cukup satu pencarian |
| Primary key gabungan di `project_members` | Orang yang sama tidak bisa masuk dua kali |
| `due_date` bertipe `date` | Tenggat dihitung per hari dalam WIB dan tidak bergeser karena zona waktu |
| `status_changed_by` menunjuk ke `users` | Admin yang bukan anggota project tetap tercatat |

**Yang dijaga database**

| Aturan | Cara |
|---|---|
| Assignee harus anggota project | Foreign key gabungan `tasks_assignee_is_member` |
| User pemilik project tidak bisa dihapus | `ON DELETE RESTRICT` di `projects.owner_id` |
| File maksimal 2 MB dan jenisnya terbatas | `CHECK` di `attachments` |
| Judul, deskripsi task, dan nama project tidak kosong | `NOT NULL` dan `CHECK` |
| Email unik dan huruf kecil | `UNIQUE` dan `CHECK` |

## Hak akses

Role berlaku di seluruh sistem. Owner dan anggota berlaku di satu project.

| Aksi | Admin | Owner | Anggota | Bukan anggota |
|---|---|---|---|---|
| Buat project baru | Ya | Ya | Ya | Ya |
| Lihat project, task, dan file | Ya | Ya | Ya | Tidak |
| Buat, ubah, pindah status, hapus task | Ya | Ya | Ya | Tidak |
| Unggah, unduh, hapus file | Ya | Ya | Ya | Tidak |
| Ubah dan hapus project | Ya | Ya | Tidak | Tidak |
| Tambah dan keluarkan anggota | Ya | Ya | Tidak | Tidak |
| Lihat user, ubah role, hapus user | Ya | Tidak | Tidak | Tidak |

Bukan anggota mendapat 404, bukan 403, supaya keberadaan project orang lain tidak bocor. Admin tidak bisa menghapus akunnya sendiri, dan Admin terakhir tidak bisa diturunkan.

## Keamanan

- **Akun.** Password di-hash dengan argon2id. Sesi disimpan di database, dan cookie-nya `HttpOnly` dan `SameSite=Lax`. Akun baru selalu Member, dan pendaftaran yang mencoba mengisi role sendiri ditolak.
- **Hak akses.** Diperiksa di server untuk setiap halaman dan endpoint, bukan hanya disembunyikan di tampilan.
- **File.** Jenisnya dikenali dari isi file, disimpan di luar folder publik, dan selalu dikirim sebagai unduhan.
- **Isian.** Semua diperiksa di server. Panjangnya dibatasi: nama akun dan nama project 100 karakter, judul task 200, dan deskripsi 5.000. Satu kiriman JSON paling besar 64 KB, termasuk di endpoint masuk dan daftar.
- **Permintaan dari situs lain.** Perubahan data yang dikirim halaman dari situs atau port lain ditolak dengan 403 (CSRF).
- **Header.** Situs lain tidak bisa menampilkan Otask di dalam bingkai (`frame-ancestors 'none'`), dan browser tidak menebak jenis file (`nosniff`).

## API

Masuk ke aplikasi, lalu buka `/api-docs` atau pilih **Dokumentasi API** di menu akun. Semua endpoint bisa dijalankan dari sana dengan sesi yang sedang dipakai. Spesifikasi OpenAPI-nya ada di `/api/openapi`, dan aturan isiannya dibuat dari skema Zod yang sama dengan validasi server.

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| Semua | `/api/auth/*` | Daftar, masuk, Google, keluar | Publik |
| GET, POST | `/api/projects` | Daftar dan buat project | Sudah masuk |
| GET | `/api/projects/:id` | Detail project | Anggota, Admin |
| PATCH, DELETE | `/api/projects/:id` | Ubah dan hapus project | Owner, Admin |
| GET | `/api/projects/:id/members` | Daftar anggota | Anggota, Admin |
| POST | `/api/projects/:id/members` | Tambah anggota | Owner, Admin |
| DELETE | `/api/projects/:id/members/:userId` | Keluarkan anggota | Owner, Admin |
| GET, POST | `/api/projects/:id/tasks` | Cari, filter, dan buat task | Anggota, Admin |
| GET, PATCH, DELETE | `/api/tasks/:id` | Detail, ubah, dan hapus task | Anggota, Admin |
| PATCH | `/api/tasks/:id/status` | Pindah status | Anggota, Admin |
| POST | `/api/tasks/:id/attachments` | Unggah file | Anggota, Admin |
| GET | `/api/attachments/:id/download` | Unduh file | Anggota, Admin |
| DELETE | `/api/attachments/:id` | Hapus file | Anggota, Admin |
| GET | `/api/admin/users` | Daftar user | Admin |
| PATCH | `/api/admin/users/:id/role` | Ubah role | Admin |
| DELETE | `/api/admin/users/:id` | Hapus user | Admin |
| GET | `/api/openapi` | Spesifikasi OpenAPI | Sudah masuk |

| Status | Arti |
|---|---|
| 401 | Belum masuk |
| 403 | Bisa membuka datanya, tapi tidak punya hak untuk aksi itu |
| 404 | Tidak ada, atau bukan anggota project-nya |
| 409 | Bentrok dengan data yang ada atau perubahan orang lain |
| 413 | File lebih dari 2 MB, atau isian lebih dari 64 KB |
| 422 | Isian atau perpindahan status tidak valid |
| 429 | Terlalu banyak percobaan masuk atau daftar, hanya di mode production |

## Uji otomatis

```bash
npm test                           # tanpa Docker
docker compose exec app npm test   # dengan Docker
```

Ujinya langsung ke service dan PostgreSQL, memakai database terpisah `otask_test`. Database aplikasi tidak disentuh. Yang diuji:

- lima aturan inti: perpindahan status, tenggat, assignee, unggah file, dan hak akses
- permintaan yang datang bersamaan
- login Google, dengan jawaban Google tiruan
- kelengkapan dokumentasi API

Hasil tiap uji beserta screenshot-nya ada di [laporan pengujian](laporan/README.md).

## Batasan

- Belum ada verifikasi email dan reset password.
- Perubahan dari orang lain baru terlihat setelah halaman dimuat ulang.
- File disimpan di folder lokal, jadi belum cocok untuk lebih dari satu server.
- Percobaan login dibatasi per alamat IP, yang dibaca dari header `X-Forwarded-For`. Kalau dipasang di internet, proxy di depannya harus menimpa header itu supaya alamatnya tidak bisa dipalsukan.
