# Memasang website di cPanel Domainesia

Website terdiri dari halaman statis (`out/`), API PHP (`api/`), gambar (`uploads/`), dan database MySQL. Butuh PHP 8.0 atau lebih baru dengan ekstensi `pdo_mysql`, `mbstring`, dan `fileinfo` (cPanel > Select PHP Version).

## 1. Database

Di phpMyAdmin, pilih `smansaha_db`, lalu tab **Import**:

1. `database.sql`: tabel
2. `admin-awal.sql`: akun admin pertama
3. `data.sql`: isi situs

Dua berkas terakhir tidak ada di Git. Bila `admin-awal.sql` hilang, buat baris baru di tabel `admins` lewat phpMyAdmin: `id` diisi `UUID()`, `password_hash` diisi hasil `php -r "echo password_hash('PASSWORD_BARU', PASSWORD_BCRYPT);"`.

**Jangan impor ulang `data.sql` di situs yang sudah berjalan**, karena baris dengan id yang sama akan ditimpa.

`data.sql` dan folder gambar dibuat dengan `node scripts/export-supabase.mjs`. Ambil ulang sesaat sebelum pindah agar berita terbaru ikut. Tanpa login, draft dan data nonaktif tidak terbawa; cara menyertakannya ada di bagian atas skrip.

## 2. Unggah ke `public_html`

| Dari komputer | Ke cPanel |
|---|---|
| isi folder `out/` (termasuk `.htaccess`) | `public_html/` |
| folder `domainesia-backend/api/` | `public_html/api/` |
| folder `domainesia-backend/uploads/` | `public_html/uploads/` |

- Aktifkan **Settings > Show Hidden Files** supaya `.htaccess` terlihat.
- Bila `public_html/.htaccess` sudah berisi baris buatan cPanel (`php -- BEGIN cPanel-generated handler`), gabungkan; jangan hapus baris itu.
- Jangan unggah `database.sql`, `admin-awal.sql`, `data.sql`, `.env.local`, `node_modules`, atau `src`.

## 3. Password database

Di File Manager, salin `api/config.local.example.php` menjadi `public_html/api/config.local.php`, lalu isi `DB_PASS`. Berkas itu hanya ada di server dan diabaikan Git.

## 4. Pindahkan domain

1. Catat pengaturan DNS yang ada, terutama email (MX), sebelum mengubah apa pun.
2. Arahkan `smansa-haltim.sch.id` dan `www` ke server Domainesia.
3. Jalankan **SSL/TLS Status > Run AutoSSL**. `.htaccess` mengalihkan ke HTTPS, jadi situs baru bisa dibuka setelah SSL terbit.
4. Biarkan Vercel dan Supabase tetap aktif sampai situs baru selesai diperiksa.

## 5. Pemeriksaan

- `https://smansa-haltim.sch.id/api/data.php?resource=site` menampilkan JSON.
- `https://smansa-haltim.sch.id/api/config.php` dan `/api/config.local.php` ditolak (403).
- Beranda, berita, satu artikel, dan galeri tampil beserta gambarnya.
- Login di `/admin/`, lalu segera ganti password di menu **Ganti Password**.
- Coba tambah, ubah, dan hapus satu artikel beserta gambarnya.

## Memperbarui kode

Berita, galeri, guru, mitra, dan pengaturan cukup diubah dari panel admin. Untuk perubahan kode:

1. Di VS Code: `npm run paket`. Hasilnya `domainesia-backend/update-cpanel.zip`.
2. Di File Manager cPanel: cadangkan `public_html`, unggah ZIP itu ke `public_html`, klik **Extract**, lalu hapus ZIP-nya.
3. Buka situs (Ctrl+F5), satu artikel, dan `/admin/`.

Paket tidak memuat `api/config.local.php`, isi `uploads/`, dan `.htaccess` utama, jadi ketiganya tidak tertimpa. Bila `public/.htaccess` berubah, salin isinya secara manual tanpa menghapus baris buatan cPanel. Bila tabel berubah, jalankan `ALTER TABLE` di phpMyAdmin sebelum mengunggah kode, setelah mengekspor database.

Jangan mengunduh `config.local.php` dari server ke folder proyek.
## Pengembangan lokal

Buat `api/config.local.php` untuk database lokal, jalankan server PHP di port 8000 dengan folder `api/` dan `uploads/`, lalu `npm run dev`. Alamat lain bisa diisi lewat variabel `PHP_SERVER`.
