/**
 * Demo data. Safe to run again: the demo users and the two demo projects go back
 * to their starting state, everything else in the database stays as it is.
 */
import 'dotenv/config';
import { hash } from '@node-rs/argon2';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { TaskPriority, TaskStatus } from '@prisma/client';
import { todayWib } from '../src/lib/dates';
import { db } from '../src/lib/db';

const PASSWORD = 'otask-demo';
const UPLOAD_DIR = process.env.UPLOAD_DIR || './storage';
const DAY = 86_400_000;

const USERS = {
  andi: { name: 'Andi Pratama', email: 'andi@contoh.id', role: 'ADMIN' },
  budi: { name: 'Budi Santoso', email: 'budi@contoh.id', role: 'MEMBER' },
  citra: { name: 'Citra Lestari', email: 'citra@contoh.id', role: 'MEMBER' },
  dewi: { name: 'Dewi Anggraini', email: 'dewi@contoh.id', role: 'MEMBER' },
} as const;
type Who = keyof typeof USERS;

type DemoTask = {
  title: string;
  description: string;
  status: TaskStatus;
  assignee: Who;
  /** Days from today, so the board looks the same whenever it is seeded. */
  due: number;
  priority: TaskPriority;
  withFiles?: boolean;
};

const PROJECTS: { id: string; name: string; description: string; owner: Who; members: Who[]; tasks: DemoTask[] }[] = [
  {
    id: '0a5c0000-0000-4000-8000-000000000001',
    name: 'Website Katalog UMKM',
    description: 'Katalog online untuk 40 penjual di pasar kampus.',
    owner: 'andi',
    members: ['andi', 'budi', 'citra', 'dewi'],
    tasks: [
      { title: 'Susun konten halaman Tentang', description: 'Tulis cerita singkat pasar kampus dan cara penjual bergabung.', status: 'TODO', assignee: 'citra', due: 2, priority: 'MEDIUM' },
      { title: 'Uji form pendaftaran penjual', description: 'Coba isian kosong, nomor telepon salah, dan foto yang terlalu besar.', status: 'TODO', assignee: 'budi', due: 3, priority: 'HIGH' },
      { title: 'Siapkan akun demo', description: 'Buat satu akun penjual dan satu akun pembeli untuk presentasi.', status: 'TODO', assignee: 'andi', due: 5, priority: 'LOW' },
      { title: 'Tulis panduan untuk admin', description: 'Jelaskan cara menyetujui penjual baru dan menyembunyikan produk.', status: 'TODO', assignee: 'dewi', due: 9, priority: 'LOW' },
      { title: 'Desain kartu produk', description: 'Kartu memuat foto, nama produk, harga, dan nama penjual.', status: 'IN_PROGRESS', assignee: 'dewi', due: -1, priority: 'MEDIUM' },
      { title: 'Filter produk per kategori', description: 'Pembeli bisa memilih makanan, minuman, atau kerajinan.', status: 'IN_PROGRESS', assignee: 'citra', due: 0, priority: 'MEDIUM' },
      { title: 'Halaman detail produk', description: 'Tampilkan foto, harga, dan nomor WhatsApp penjual. Tombol WhatsApp membuka chat yang sudah berisi nama produknya.', status: 'IN_PROGRESS', assignee: 'budi', due: 4, priority: 'HIGH', withFiles: true },
      { title: 'Wireframe halaman utama', description: 'Susunan halaman utama untuk laptop dan HP.', status: 'DONE', assignee: 'dewi', due: -6, priority: 'MEDIUM' },
      { title: 'Skema database', description: 'Tabel penjual, produk, dan kategori beserta relasinya.', status: 'DONE', assignee: 'andi', due: -4, priority: 'HIGH' },
      { title: 'Halaman masuk dan daftar', description: 'Penjual masuk memakai email dan password.', status: 'DONE', assignee: 'budi', due: -3, priority: 'HIGH' },
    ],
  },
  {
    // Andi and Dewi are not members: useful to show admin access and "not found"
    id: '0a5c0000-0000-4000-8000-000000000002',
    name: 'Aplikasi Absensi Lab',
    description: 'Absensi praktikum memakai kode QR di pintu lab.',
    owner: 'budi',
    members: ['budi', 'citra'],
    tasks: [
      { title: 'Cetak kode QR tiap ruangan', description: 'Satu kode untuk tiap lab, dilaminasi dan ditempel di pintu.', status: 'TODO', assignee: 'citra', due: 6, priority: 'LOW' },
      { title: 'Ekspor rekap ke Excel', description: 'Asisten bisa mengunduh rekap kehadiran per kelas.', status: 'TODO', assignee: 'budi', due: 8, priority: 'MEDIUM' },
      { title: 'Pindai kode QR dari HP', description: 'Halaman pemindai harus jalan di Chrome Android dan Safari iPhone.', status: 'IN_PROGRESS', assignee: 'budi', due: 1, priority: 'HIGH' },
      { title: 'Halaman daftar hadir', description: 'Tampilkan nama, NIM, dan jam masuk peserta praktikum.', status: 'IN_PROGRESS', assignee: 'citra', due: 3, priority: 'MEDIUM' },
      { title: 'Wawancara asisten lab', description: 'Catat masalah absensi kertas dari tiga asisten.', status: 'DONE', assignee: 'citra', due: -7, priority: 'MEDIUM' },
      { title: 'Impor data mahasiswa', description: 'Masukkan nama dan NIM dari berkas kelas semester ini.', status: 'DONE', assignee: 'budi', due: -2, priority: 'HIGH' },
    ],
  },
];

/** A one-page PDF with one line of text (plain ASCII, no brackets). */
function makePdf(text: string) {
  const stream = `BT /F1 20 Tf 72 760 Td (${text}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => {
    const at = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((at) => `${String(at).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

async function main() {
  const projectIds = PROJECTS.map((p) => p.id);
  const now = new Date();
  const today = new Date(todayWib(now)).getTime();
  const password = await hash(PASSWORD);

  const files = [
    { originalName: 'Sketsa halaman.pdf', mimeType: 'application/pdf', by: 'budi' as Who, storageKey: randomUUID(), bytes: makePdf('Sketsa halaman detail produk') },
    { originalName: 'Foto produk.png', mimeType: 'image/png', by: 'andi' as Who, storageKey: randomUUID(), bytes: await readFile('src/app/apple-icon.png') },
  ];
  await mkdir(UPLOAD_DIR, { recursive: true });
  for (const f of files) await writeFile(path.join(UPLOAD_DIR, f.storageKey), f.bytes);

  const oldFiles = await db.attachment.findMany({ where: { task: { projectId: { in: projectIds } } }, select: { storageKey: true } });

  try {
    await db.$transaction(async (tx) => {
      const ids = {} as Record<Who, string>;
      for (const who of Object.keys(USERS) as Who[]) {
        const { name, email, role } = USERS[who];
        const user = await tx.user.upsert({ where: { email }, update: { name, role }, create: { id: randomUUID(), name, email, role } });
        ids[who] = user.id;
        // Same shape as an account made by Better Auth sign-up
        await tx.account.upsert({
          where: { providerId_accountId: { providerId: 'credential', accountId: user.id } },
          update: { password },
          create: { id: randomUUID(), userId: user.id, providerId: 'credential', accountId: user.id, password },
        });
      }

      await tx.project.deleteMany({ where: { id: { in: projectIds } } });
      for (const p of PROJECTS) {
        await tx.project.create({
          data: { id: p.id, name: p.name, description: p.description, ownerId: ids[p.owner], members: { create: p.members.map((who) => ({ userId: ids[who] })) } },
        });
        for (const t of p.tasks) {
          const moved = t.status !== 'TODO';
          await tx.task.create({
            data: {
              projectId: p.id,
              assigneeId: ids[t.assignee],
              createdById: ids[p.owner],
              title: t.title,
              description: t.description,
              status: t.status,
              priority: t.priority,
              dueDate: new Date(today + t.due * DAY),
              statusChangedById: moved ? ids[t.assignee] : null,
              statusChangedAt: moved ? now : null,
              attachments: t.withFiles
                ? { create: files.map((f) => ({ originalName: f.originalName, mimeType: f.mimeType, sizeBytes: f.bytes.length, storageKey: f.storageKey, uploadedById: ids[f.by] })) }
                : undefined,
            },
          });
        }
      }
    }, { timeout: 20_000 });
  } catch (error) {
    // Nothing was saved, so the new files belong to nobody
    for (const f of files) await rm(path.join(UPLOAD_DIR, f.storageKey), { force: true });
    throw error;
  }

  for (const f of oldFiles) await rm(path.join(UPLOAD_DIR, f.storageKey), { force: true });

  const taskCount = PROJECTS.reduce((sum, p) => sum + p.tasks.length, 0);
  console.log(`Seeded ${Object.keys(USERS).length} users, ${PROJECTS.length} projects, ${taskCount} tasks, ${files.length} files. Password: ${PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
