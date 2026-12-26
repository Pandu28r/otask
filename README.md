# Otask

Aplikasi manajemen project dan task tim: siapa mengerjakan apa, sudah sampai mana, dan kapan tenggatnya.

> Masih dalam pengerjaan. Penjelasan arsitektur, ERD, dan API menyusul.

## Menjalankan di komputer sendiri

Butuh Node.js 22.12 atau 24 ke atas, dan Docker.

```bash
npm install
cp .env.example .env          # lalu isi BETTER_AUTH_SECRET, perintahnya ada di dalam file
docker compose up -d --wait   # PostgreSQL 16
npx prisma migrate dev
npx prisma generate
npx prisma db seed
npm run dev                   # http://localhost:3000
```

Kalau port 5432 sudah dipakai, aktifkan `DB_PORT=5433` di `.env` dan ganti juga port di `DATABASE_URL`.

## Akun demo

Password semua akun: `otask-demo`

| Nama | Email | Role | Project |
|---|---|---|---|
| Andi Pratama | `andi@contoh.id` | Admin | Owner Website Katalog UMKM |
| Budi Santoso | `budi@contoh.id` | Member | Owner Aplikasi Absensi Lab, anggota Website Katalog UMKM |
| Citra Lestari | `citra@contoh.id` | Member | Anggota kedua project |
| Dewi Anggraini | `dewi@contoh.id` | Member | Anggota Website Katalog UMKM |

`npx prisma db seed` boleh dijalankan berulang. Akun dan dua project demo kembali ke keadaan awal, data lain tidak disentuh.

## Uji otomatis

```bash
npm test
```

Ujinya langsung ke service dan PostgreSQL, memakai database terpisah `otask_test` yang dibuat bersama container. Database aplikasi tidak disentuh. Lima aturan inti yang diuji: perpindahan status, tenggat, assignee, upload, dan hak akses.
