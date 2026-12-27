# Laporan pengujian Otask

Screenshot setiap halaman dan setiap keadaannya: berhasil, ditolak, kosong, loading, dan error. Cara menjalankan aplikasi dan penjelasan sistemnya ada di [README utama](../README.md).

| | |
|---|---|
| Tanggal uji | 28 Desember 2026 |
| Yang diuji | Aplikasi dalam mode production (`npm run build`, lalu `npm start`) dan PostgreSQL 16 |
| Browser | Chromium otomatis, layar laptop 1280 × 800 dan HP 375 × 812 |
| Data | Dari seeder, ditambah akun dan project yang dibuat selama uji |
| Uji otomatis | 62 dari 62 lolos |

## Daftar isi

1. [Akun](#akun)
2. [Dashboard dan project](#dashboard-dan-project)
3. [Membuat task](#membuat-task)
4. [Pindah status](#pindah-status)
5. [Cari dan filter](#cari-dan-filter)
6. [Detail, ubah, dan hapus task](#detail-ubah-dan-hapus-task)
7. [Lampiran](#lampiran)
8. [Anggota project](#anggota-project)
9. [Kelola user](#kelola-user)
10. [Hak akses](#hak-akses)
11. [Loading dan error](#loading-dan-error)
12. [Tampilan HP](#tampilan-hp)
13. [Dokumentasi API](#dokumentasi-api)
14. [Uji otomatis](#uji-otomatis)
15. [Menjalankan dari nol](#menjalankan-dari-nol)

## Ringkasan skenario utama

| Uji | Hasil | Bukti |
|---|---|---|
| Jalankan dari nol tanpa kredensial Google | Aplikasi jalan, tombol Google nonaktif | [Dari nol](gambar/uji-07-dari-nol.png), [tombol Google](gambar/akun-11-google-nonaktif.png) |
| Member membuka project orang lain | Tidak ditemukan | [Halaman](gambar/akses-01-project-orang-lain.png), [API](gambar/api-03-akses-ditolak.png) |
| Member membuka kelola user, juga lewat Swagger | Ditolak | [Halaman](gambar/akses-02-member-buka-admin.png), [Swagger](gambar/api-02-swagger-member-ditolak.png) |
| Dua orang memindahkan task yang sama | Yang kedua mendapat pesan bentrok | [Pertama](gambar/status-03-bentrok-pertama.png), [kedua](gambar/status-04-bentrok-kedua.png) |
| Unggah `.exe` yang diganti nama jadi `.pdf` | Ditolak dari isi filenya | [Halaman](gambar/lampiran-03-ditolak.png), [API](gambar/api-04-aturan-ditolak.png) |
| Buka alamat unduhan tanpa login | Ditolak, 401 | [API](gambar/api-03-akses-ditolak.png) |
| Turunkan role user yang sedang masuk | Aksesnya hilang tanpa masuk ulang | [Sebelum](gambar/admin-04-citra-sebagai-admin.png), [sesudah](gambar/admin-05-citra-setelah-diturunkan.png) |
| Tujuh halaman utama di lebar 375 px | Tampil rapi | [Tampilan HP](#tampilan-hp) |

## Akun

|  |  |
|---|---|
| Form daftar<br><a href="gambar/akun-07-daftar.png"><img src="gambar/akun-07-daftar.png" alt="Form daftar"></a> | Dikirim kosong: setiap isian diberi pesan<br><a href="gambar/akun-08-daftar-kosong.png"><img src="gambar/akun-08-daftar-kosong.png" alt="Dikirim kosong: setiap isian diberi pesan"></a> |
| Email tidak lengkap dan password kurang dari 8 karakter<br><a href="gambar/akun-09-daftar-tidak-valid.png"><img src="gambar/akun-09-daftar-tidak-valid.png" alt="Email tidak lengkap dan password kurang dari 8 karakter"></a> | Email sudah punya akun<br><a href="gambar/akun-10-email-terpakai.png"><img src="gambar/akun-10-email-terpakai.png" alt="Email sudah punya akun"></a> |
| Form masuk<br><a href="gambar/akun-01-masuk.png"><img src="gambar/akun-01-masuk.png" alt="Form masuk"></a> | Dikirim kosong<br><a href="gambar/akun-04-masuk-kosong.png"><img src="gambar/akun-04-masuk-kosong.png" alt="Dikirim kosong"></a> |
| Password salah. Pesannya tidak menyebut bagian mana yang salah<br><a href="gambar/akun-02-masuk-salah.png"><img src="gambar/akun-02-masuk-salah.png" alt="Password salah. Pesannya tidak menyebut bagian mana yang salah"></a> | Terlalu banyak percobaan, ditahan sementara (429)<br><a href="gambar/akun-03-terlalu-banyak.png"><img src="gambar/akun-03-terlalu-banyak.png" alt="Terlalu banyak percobaan, ditahan sementara (429)"></a> |
| Loading saat memeriksa akun<br><a href="gambar/akun-05-memeriksa.png"><img src="gambar/akun-05-memeriksa.png" alt="Loading saat memeriksa akun"></a> | Koneksi putus saat masuk<br><a href="gambar/akun-06-koneksi-putus.png"><img src="gambar/akun-06-koneksi-putus.png" alt="Koneksi putus saat masuk"></a> |
| Tombol Google membuka halaman login Google asli untuk Otask<br><a href="gambar/akun-16-halaman-google.png"><img src="gambar/akun-16-halaman-google.png" alt="Tombol Google membuka halaman login Google asli untuk Otask"></a> | Kredensial Google tidak diisi: tombol nonaktif, fitur lain tetap jalan<br><a href="gambar/akun-11-google-nonaktif.png"><img src="gambar/akun-11-google-nonaktif.png" alt="Kredensial Google tidak diisi: tombol nonaktif, fitur lain tetap jalan"></a> |
| Email Google sudah terdaftar dengan password<br><a href="gambar/akun-12-google-email-terpakai.png"><img src="gambar/akun-12-google-email-terpakai.png" alt="Email Google sudah terdaftar dengan password"></a> | Masuk dengan Google dibatalkan<br><a href="gambar/akun-13-google-dibatalkan.png"><img src="gambar/akun-13-google-dibatalkan.png" alt="Masuk dengan Google dibatalkan"></a> |
| Menu akun Admin, ada Kelola user<br><a href="gambar/akun-14-menu-admin.png"><img src="gambar/akun-14-menu-admin.png" alt="Menu akun Admin, ada Kelola user"></a> | Menu akun Member, tanpa Kelola user<br><a href="gambar/akun-15-menu-member.png"><img src="gambar/akun-15-menu-member.png" alt="Menu akun Member, tanpa Kelola user"></a> |

## Dashboard dan project

|  |  |
|---|---|
| **Kosong:** akun baru belum punya project<br><a href="gambar/project-01-dashboard-kosong.png"><img src="gambar/project-01-dashboard-kosong.png" alt="Kosong: akun baru belum punya project"></a> | Member melihat project yang dimiliki dan diikuti<br><a href="gambar/project-02-dashboard-member.png"><img src="gambar/project-02-dashboard-member.png" alt="Member melihat project yang dimiliki dan diikuti"></a> |
| Admin melihat semua project, termasuk yang tidak dia ikuti<br><a href="gambar/project-03-dashboard-admin.png"><img src="gambar/project-03-dashboard-admin.png" alt="Admin melihat semua project, termasuk yang tidak dia ikuti"></a> | Kartu dengan keterangan Semua selesai dan 1 task telat<br><a href="gambar/project-12-kartu-semua-selesai.png"><img src="gambar/project-12-kartu-semua-selesai.png" alt="Kartu dengan keterangan Semua selesai dan 1 task telat"></a> |
| Form project baru<br><a href="gambar/project-04-form-baru.png"><img src="gambar/project-04-form-baru.png" alt="Form project baru"></a> | Nama project wajib diisi<br><a href="gambar/project-05-nama-kosong.png"><img src="gambar/project-05-nama-kosong.png" alt="Nama project wajib diisi"></a> |
| **Kosong:** project baru belum punya task<br><a href="gambar/project-06-project-baru-kosong.png"><img src="gambar/project-06-project-baru-kosong.png" alt="Kosong: project baru belum punya task"></a> | Menu project, hanya untuk owner dan Admin<br><a href="gambar/project-07-menu.png"><img src="gambar/project-07-menu.png" alt="Menu project, hanya untuk owner dan Admin"></a> |
| Ubah project<br><a href="gambar/project-08-ubah.png"><img src="gambar/project-08-ubah.png" alt="Ubah project"></a> | Konfirmasi hapus menghitung task, file, dan anggota yang terdampak<br><a href="gambar/project-09-hapus-konfirmasi.png"><img src="gambar/project-09-hapus-konfirmasi.png" alt="Konfirmasi hapus menghitung task, file, dan anggota yang terdampak"></a> |
| Konfirmasi hapus untuk project tanpa task<br><a href="gambar/project-10-hapus-kosong.png"><img src="gambar/project-10-hapus-kosong.png" alt="Konfirmasi hapus untuk project tanpa task"></a> | Project terhapus bersama 10 task dan 2 file<br><a href="gambar/project-11-terhapus.png"><img src="gambar/project-11-terhapus.png" alt="Project terhapus bersama 10 task dan 2 file"></a> |

## Membuat task

|  |  |
|---|---|
| Board tiga kolom, urut dari tenggat terdekat<br><a href="gambar/task-01-board.png"><img src="gambar/task-01-board.png" alt="Board tiga kolom, urut dari tenggat terdekat"></a> | Form task baru<br><a href="gambar/task-02-form-kosong.png"><img src="gambar/task-02-form-kosong.png" alt="Form task baru"></a> |
| Kelima isian wajib diisi<br><a href="gambar/task-03-wajib-diisi.png"><img src="gambar/task-03-wajib-diisi.png" alt="Kelima isian wajib diisi"></a> | Assignee hanya bisa dipilih dari anggota project<br><a href="gambar/task-04-pilihan-assignee.png"><img src="gambar/task-04-pilihan-assignee.png" alt="Assignee hanya bisa dipilih dari anggota project"></a> |
| Tenggat sebelum hari ini ditolak<br><a href="gambar/task-05-tenggat-lewat.png"><img src="gambar/task-05-tenggat-lewat.png" alt="Tenggat sebelum hari ini ditolak"></a> | File `.exe`, 3 MB, dan kosong ditolak sebelum dikirim<br><a href="gambar/task-06-file-ditolak.png"><img src="gambar/task-06-file-ditolak.png" alt="File .exe, 3 MB, dan kosong ditolak sebelum dikirim"></a> |
| Menutup form yang sudah terisi meminta konfirmasi<br><a href="gambar/task-07-buang-isian.png"><img src="gambar/task-07-buang-isian.png" alt="Menutup form yang sudah terisi meminta konfirmasi"></a> | Form terisi lengkap dengan dua lampiran<br><a href="gambar/task-08-form-terisi.png"><img src="gambar/task-08-form-terisi.png" alt="Form terisi lengkap dengan dua lampiran"></a> |
| Task masuk ke To Do<br><a href="gambar/task-09-berhasil-dibuat.png"><img src="gambar/task-09-berhasil-dibuat.png" alt="Task masuk ke To Do"></a> | Server menolak PDF palsu, tapi task-nya tetap tersimpan<br><a href="gambar/task-10-file-gagal-terunggah.png"><img src="gambar/task-10-file-gagal-terunggah.png" alt="Server menolak PDF palsu, tapi task-nya tetap tersimpan"></a> |

## Pindah status

|  |  |
|---|---|
| Pindah ke In Progress, dengan tombol Urungkan<br><a href="gambar/status-01-pindah.png"><img src="gambar/status-01-pindah.png" alt="Pindah ke In Progress, dengan tombol Urungkan"></a> | Setelah Urungkan, task kembali ke To Do<br><a href="gambar/status-02-diurungkan.png"><img src="gambar/status-02-diurungkan.png" alt="Setelah Urungkan, task kembali ke To Do"></a> |
| Bentrok: Budi memindahkan task ke Done lebih dulu<br><a href="gambar/status-03-bentrok-pertama.png"><img src="gambar/status-03-bentrok-pertama.png" alt="Bentrok: Budi memindahkan task ke Done lebih dulu"></a> | Citra memindahkan task yang sama, dan diberi tahu siapa yang lebih dulu<br><a href="gambar/status-04-bentrok-kedua.png"><img src="gambar/status-04-bentrok-kedua.png" alt="Citra memindahkan task yang sama, dan diberi tahu siapa yang lebih dulu"></a> |
| Koneksi putus: perubahan ditahan dan bisa dikirim lagi<br><a href="gambar/status-05-koneksi-putus.png"><img src="gambar/status-05-koneksi-putus.png" alt="Koneksi putus: perubahan ditahan dan bisa dikirim lagi"></a> | Setelah Kirim lagi, perubahan tersimpan<br><a href="gambar/status-06-terkirim-lagi.png"><img src="gambar/status-06-terkirim-lagi.png" alt="Setelah Kirim lagi, perubahan tersimpan"></a> |
| Semua task selesai. Kolom To Do dan In Progress **kosong**<br><a href="gambar/status-07-semua-selesai.png"><img src="gambar/status-07-semua-selesai.png" alt="Semua task selesai. Kolom To Do dan In Progress kosong"></a> |  |

## Cari dan filter

|  |  |
|---|---|
| Kata kunci "halaman"<br><a href="gambar/cari-01-kata-kunci.png"><img src="gambar/cari-01-kata-kunci.png" alt="Kata kunci &quot;halaman&quot;"></a> | Pilihan filter assignee<br><a href="gambar/cari-05-pilihan-assignee.png"><img src="gambar/cari-05-pilihan-assignee.png" alt="Pilihan filter assignee"></a> |
| Kata kunci dan assignee. Kolom To Do **kosong**<br><a href="gambar/cari-02-gabungan.png"><img src="gambar/cari-02-gabungan.png" alt="Kata kunci dan assignee. Kolom To Do kosong"></a> | Kata kunci, status, dan assignee sekaligus<br><a href="gambar/cari-03-tiga-filter.png"><img src="gambar/cari-03-tiga-filter.png" alt="Kata kunci, status, dan assignee sekaligus"></a> |
| **Kosong:** tidak ada task yang cocok<br><a href="gambar/cari-04-tidak-cocok.png"><img src="gambar/cari-04-tidak-cocok.png" alt="Kosong: tidak ada task yang cocok"></a> |  |

## Detail, ubah, dan hapus task

|  |  |
|---|---|
| Detail task dengan dua lampiran<br><a href="gambar/detail-01-lengkap.png"><img src="gambar/detail-01-lengkap.png" alt="Detail task dengan dua lampiran"></a> | **Kosong:** belum ada lampiran<br><a href="gambar/detail-02-tanpa-lampiran.png"><img src="gambar/detail-02-tanpa-lampiran.png" alt="Kosong: belum ada lampiran"></a> |
| Task yang lewat tenggat<br><a href="gambar/detail-03-telat.png"><img src="gambar/detail-03-telat.png" alt="Task yang lewat tenggat"></a> | Task yang sudah Done<br><a href="gambar/detail-04-selesai.png"><img src="gambar/detail-04-selesai.png" alt="Task yang sudah Done"></a> |
| Form ubah, tanpa pilihan status<br><a href="gambar/detail-05-ubah.png"><img src="gambar/detail-05-ubah.png" alt="Form ubah, tanpa pilihan status"></a> | Judul dikosongkan<br><a href="gambar/detail-06-ubah-tidak-valid.png"><img src="gambar/detail-06-ubah-tidak-valid.png" alt="Judul dikosongkan"></a> |
| Menutup form yang sudah diubah meminta konfirmasi<br><a href="gambar/detail-07-buang-perubahan.png"><img src="gambar/detail-07-buang-perubahan.png" alt="Menutup form yang sudah diubah meminta konfirmasi"></a> | Perubahan tersimpan<br><a href="gambar/detail-08-tersimpan.png"><img src="gambar/detail-08-tersimpan.png" alt="Perubahan tersimpan"></a> |
| Konfirmasi hapus menampilkan file yang ikut hilang<br><a href="gambar/detail-09-hapus-konfirmasi.png"><img src="gambar/detail-09-hapus-konfirmasi.png" alt="Konfirmasi hapus menampilkan file yang ikut hilang"></a> | Task terhapus bersama 2 file<br><a href="gambar/detail-10-terhapus.png"><img src="gambar/detail-10-terhapus.png" alt="Task terhapus bersama 2 file"></a> |

## Lampiran

Unduhan dibuktikan lewat API di bagian [Hak akses](#hak-akses).

|  |  |
|---|---|
| Loading: unggahan berjalan dan bisa dibatalkan<br><a href="gambar/lampiran-01-mengunggah.png"><img src="gambar/lampiran-01-mengunggah.png" alt="Loading: unggahan berjalan dan bisa dibatalkan"></a> | File terlampir<br><a href="gambar/lampiran-02-berhasil.png"><img src="gambar/lampiran-02-berhasil.png" alt="File terlampir"></a> |
| Empat file ditolak: `.exe`, 3 MB, kosong, dan `.exe` yang diganti nama jadi `.pdf`<br><a href="gambar/lampiran-03-ditolak.png"><img src="gambar/lampiran-03-ditolak.png" alt="Empat file ditolak: .exe, 3 MB, kosong, dan .exe yang diganti nama jadi .pdf"></a> | Koneksi putus, bisa diunggah lagi<br><a href="gambar/lampiran-04-koneksi-putus.png"><img src="gambar/lampiran-04-koneksi-putus.png" alt="Koneksi putus, bisa diunggah lagi"></a> |
| Konfirmasi hapus menampilkan nama file dan pengunggahnya<br><a href="gambar/lampiran-05-hapus-konfirmasi.png"><img src="gambar/lampiran-05-hapus-konfirmasi.png" alt="Konfirmasi hapus menampilkan nama file dan pengunggahnya"></a> | File terhapus<br><a href="gambar/lampiran-06-terhapus.png"><img src="gambar/lampiran-06-terhapus.png" alt="File terhapus"></a> |

## Anggota project

|  |  |
|---|---|
| Owner bisa menambah dan mengeluarkan anggota<br><a href="gambar/anggota-01-owner.png"><img src="gambar/anggota-01-owner.png" alt="Owner bisa menambah dan mengeluarkan anggota"></a> | Anggota biasa hanya bisa melihat<br><a href="gambar/anggota-02-anggota-biasa.png"><img src="gambar/anggota-02-anggota-biasa.png" alt="Anggota biasa hanya bisa melihat"></a> |
| Email tidak lengkap<br><a href="gambar/anggota-03-email-tidak-valid.png"><img src="gambar/anggota-03-email-tidak-valid.png" alt="Email tidak lengkap"></a> | Email belum terdaftar<br><a href="gambar/anggota-04-belum-terdaftar.png"><img src="gambar/anggota-04-belum-terdaftar.png" alt="Email belum terdaftar"></a> |
| Sudah jadi anggota<br><a href="gambar/anggota-05-sudah-anggota.png"><img src="gambar/anggota-05-sudah-anggota.png" alt="Sudah jadi anggota"></a> | Anggota ditambahkan<br><a href="gambar/anggota-06-berhasil.png"><img src="gambar/anggota-06-berhasil.png" alt="Anggota ditambahkan"></a> |
| Konfirmasi menampilkan task yang pindah ke owner<br><a href="gambar/anggota-07-keluarkan-konfirmasi.png"><img src="gambar/anggota-07-keluarkan-konfirmasi.png" alt="Konfirmasi menampilkan task yang pindah ke owner"></a> | Setelah dikeluarkan, 3 task-nya dipegang owner<br><a href="gambar/anggota-08-dikeluarkan.png"><img src="gambar/anggota-08-dikeluarkan.png" alt="Setelah dikeluarkan, 3 task-nya dipegang owner"></a> |

## Kelola user

|  |  |
|---|---|
| Daftar user. Admin terakhir tidak bisa diturunkan<br><a href="gambar/admin-01-daftar-user.png"><img src="gambar/admin-01-daftar-user.png" alt="Daftar user. Admin terakhir tidak bisa diturunkan"></a> | Konfirmasi menampilkan hak yang berubah<br><a href="gambar/admin-02-jadikan-admin.png"><img src="gambar/admin-02-jadikan-admin.png" alt="Konfirmasi menampilkan hak yang berubah"></a> |
| Citra menjadi Admin<br><a href="gambar/admin-03-role-berubah.png"><img src="gambar/admin-03-role-berubah.png" alt="Citra menjadi Admin"></a> | Citra langsung bisa membuka Kelola user, tanpa masuk ulang<br><a href="gambar/admin-04-citra-sebagai-admin.png"><img src="gambar/admin-04-citra-sebagai-admin.png" alt="Citra langsung bisa membuka Kelola user, tanpa masuk ulang"></a> |
| Role Citra diturunkan: halaman yang sama langsung tertutup<br><a href="gambar/admin-05-citra-setelah-diturunkan.png"><img src="gambar/admin-05-citra-setelah-diturunkan.png" alt="Role Citra diturunkan: halaman yang sama langsung tertutup"></a> | Konfirmasi hapus user menampilkan jumlah task dan penerimanya<br><a href="gambar/admin-06-hapus-konfirmasi.png"><img src="gambar/admin-06-hapus-konfirmasi.png" alt="Konfirmasi hapus user menampilkan jumlah task dan penerimanya"></a> |
| Akun terhapus, 3 task pindah ke owner<br><a href="gambar/admin-07-terhapus.png"><img src="gambar/admin-07-terhapus.png" alt="Akun terhapus, 3 task pindah ke owner"></a> |  |

## Hak akses

Tabel hitam di bawah berisi jawaban asli server terhadap permintaan yang dikirim langsung ke API, tanpa lewat tampilan.

|  |  |
|---|---|
| Member membuka project orang lain<br><a href="gambar/akses-01-project-orang-lain.png"><img src="gambar/akses-01-project-orang-lain.png" alt="Member membuka project orang lain"></a> | Member membuka `/admin/users`<br><a href="gambar/akses-02-member-buka-admin.png"><img src="gambar/akses-02-member-buka-admin.png" alt="Member membuka /admin/users"></a> |
| Alamat yang tidak ada<br><a href="gambar/akses-03-alamat-salah.png"><img src="gambar/akses-03-alamat-salah.png" alt="Alamat yang tidak ada"></a> | Member mencoba endpoint Admin lewat Swagger: 403<br><a href="gambar/api-02-swagger-member-ditolak.png"><img src="gambar/api-02-swagger-member-ditolak.png" alt="Member mencoba endpoint Admin lewat Swagger: 403"></a> |

**Tanpa login, bukan anggota, bukan owner, dan bukan Admin**

![Tanpa login, bukan anggota, bukan owner, dan bukan Admin](gambar/api-03-akses-ditolak.png)

**Permintaan yang melanggar aturan bisnis**

![Permintaan yang melanggar aturan bisnis](gambar/api-04-aturan-ditolak.png)

**Cookie sesi `HttpOnly` dan `SameSite=Lax`**

![Cookie sesi HttpOnly dan SameSite=Lax](gambar/api-05-cookie.png)

## Loading dan error

Loading difoto dengan menahan jawaban server beberapa saat. Halaman gagal difoto dengan memutus aplikasi dari database.

|  |  |
|---|---|
| Loading dashboard<br><a href="gambar/loading-01-dashboard.png"><img src="gambar/loading-01-dashboard.png" alt="Loading dashboard"></a> | Loading board<br><a href="gambar/loading-02-board.png"><img src="gambar/loading-02-board.png" alt="Loading board"></a> |
| Loading detail task<br><a href="gambar/loading-03-detail.png"><img src="gambar/loading-03-detail.png" alt="Loading detail task"></a> | Loading anggota<br><a href="gambar/loading-04-anggota.png"><img src="gambar/loading-04-anggota.png" alt="Loading anggota"></a> |
| Loading kelola user<br><a href="gambar/loading-05-kelola-user.png"><img src="gambar/loading-05-kelola-user.png" alt="Loading kelola user"></a> | Halaman gagal dimuat<br><a href="gambar/error-01-halaman-gagal.png"><img src="gambar/error-01-halaman-gagal.png" alt="Halaman gagal dimuat"></a> |

## Tampilan HP

Lebar layar 375 px, lewat browser yang meniru HP.

|  |  |  |  |
|---|---|---|---|
| Masuk<br><a href="gambar/hp-01-masuk.png"><img src="gambar/hp-01-masuk.png" alt="Masuk" width="200"></a> | Daftar<br><a href="gambar/hp-02-daftar.png"><img src="gambar/hp-02-daftar.png" alt="Daftar" width="200"></a> | Dashboard **kosong**<br><a href="gambar/hp-03-dashboard-kosong.png"><img src="gambar/hp-03-dashboard-kosong.png" alt="Dashboard kosong" width="200"></a> | Dashboard<br><a href="gambar/hp-04-dashboard.png"><img src="gambar/hp-04-dashboard.png" alt="Dashboard" width="200"></a> |
| Project **kosong**<br><a href="gambar/hp-09-project-kosong.png"><img src="gambar/hp-09-project-kosong.png" alt="Project kosong" width="200"></a> | Board, satu status per tab<br><a href="gambar/hp-05-board.png"><img src="gambar/hp-05-board.png" alt="Board, satu status per tab" width="200"></a> | Buat task<br><a href="gambar/hp-06-buat-task.png"><img src="gambar/hp-06-buat-task.png" alt="Buat task" width="200"></a> | Pencarian **kosong**<br><a href="gambar/hp-07-tidak-cocok.png"><img src="gambar/hp-07-tidak-cocok.png" alt="Pencarian kosong" width="200"></a> |
| Bentrok pindah status<br><a href="gambar/hp-13-bentrok.png"><img src="gambar/hp-13-bentrok.png" alt="Bentrok pindah status" width="200"></a> | Detail task<br><a href="gambar/hp-08-detail-task.png"><img src="gambar/hp-08-detail-task.png" alt="Detail task" width="200"></a> | Anggota<br><a href="gambar/hp-10-anggota.png"><img src="gambar/hp-10-anggota.png" alt="Anggota" width="200"></a> | Kelola user<br><a href="gambar/hp-11-kelola-user.png"><img src="gambar/hp-11-kelola-user.png" alt="Kelola user" width="200"></a> |
| Tidak ditemukan<br><a href="gambar/hp-12-tidak-ditemukan.png"><img src="gambar/hp-12-tidak-ditemukan.png" alt="Tidak ditemukan" width="200"></a> |  |  |  |

## Dokumentasi API

**Swagger di `/api-docs`**

![Swagger di /api-docs](gambar/api-01-swagger.png)

## Uji otomatis

62 uji, semuanya lolos, langsung ke PostgreSQL. Teks di gambar adalah keluaran asli Vitest, dipisah per berkas supaya mudah dibaca.


**Ringkasan**

![Ringkasan](gambar/uji-00-ringkasan.png)

**Lima aturan inti: status, tenggat, assignee, unggah, dan hak akses**

![Lima aturan inti: status, tenggat, assignee, unggah, dan hak akses](gambar/uji-01-aturan-inti.png)

**Hak akses project**

![Hak akses project](gambar/uji-02-hak-akses.png)

**Dua permintaan pada saat yang sama, masing-masing diulang lima kali**

![Dua permintaan pada saat yang sama, masing-masing diulang lima kali](gambar/uji-03-bersamaan.png)

**Masuk dengan Google, dengan jawaban Google tiruan**

![Masuk dengan Google, dengan jawaban Google tiruan](gambar/uji-04-google.png)

**Pembungkus API dan skema isian**

![Pembungkus API dan skema isian](gambar/uji-05-api.png)

**Kelengkapan dokumentasi API**

![Kelengkapan dokumentasi API](gambar/uji-06-dokumentasi-api.png)

## Menjalankan dari nol

Salinan bersih project dengan database kosong. Skrip ini sama dengan yang dipakai container Docker. Cara Docker lengkap (`docker compose up`) juga sudah diuji dari nol sampai login.


**Migration, aplikasi siap, lalu seeder**

![Migration, aplikasi siap, lalu seeder](gambar/uji-07-dari-nol.png)

## Batasan pengujian

- Tampilan HP diuji lewat browser yang meniru layar HP, bukan di HP asli.
- Pesan Google untuk email terpakai dan batal difoto dengan membuka alamat kembali dari Google beserta kode error-nya.
- Halaman login Google difoto dengan kredensial asli, sampai sebelum memasukkan akun. Alur sesudahnya diperiksa di uji otomatis dengan jawaban Google tiruan.
