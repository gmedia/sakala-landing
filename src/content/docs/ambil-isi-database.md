---
title: Mengambil Isi Database
description: Cara membawa keluar isi database terkelola Sakala sebagai berkas dump, memeriksanya, lalu memulihkannya di laptop atau di penyedia PostgreSQL lain.
track: panduan
section: Panduan deploy
order: 3.9
---

# Mengambil Isi Database

Di akhir panduan ini kamu punya satu berkas, `toko.dump`, yang berisi seluruh [database terkelola](/docs/database-terkelola) milikmu dan sudah terbukti utuh. Berkas itu bisa dipulihkan di laptop atau di penyedia PostgreSQL lain.

Alamat database terkelola hanya bisa dijangkau dari proyek yang berjalan di Sakala. Karena itu `pg_dump`, alat ekspor bawaan PostgreSQL, tidak bisa dijalankan dari laptop. Panduan ini menjalankannya di proyek sementara, yang kamu hapus setelah selesai. Aplikasi utamamu tidak perlu diubah dan tetap berjalan.

> **Status per 29 Desember 2026.** Perintah untuk mengirim, mengunduh, memeriksa, dan memulihkan berkas sudah dijalankan di komputer kami dengan PostgreSQL 18, aturan akses yang sama seperti di Sakala, dan database sekitar 150 MB. Jalur lengkapnya di Sakala sendiri belum dicoba.

## Kapan memakainya

- Kamu mau pindah ke penyedia lain, atau mau menghapus database tetapi masih butuh isinya.
- Kamu mau cadangan sendiri, di luar [backup malam](/docs/database-terkelola#backup-dan-pemulihan) yang hanya bisa dipulihkan maintainer.
- Kamu butuh salinan data untuk mencari masalah di laptop.

Berkasnya memuat keadaan database saat ekspor dimulai. Data yang ditulis sesudahnya tidak ikut. Kalau kamu mau pindah, hentikan dulu penulisan data di aplikasimu.

## Pilih caranya

**Cara A, kirim ke penyimpanan S3.** Ini yang kami sarankan. Proyek sementara mengirim berkasnya ke bucket privat, lalu kamu mengunduhnya dari sana. Tidak ada alamat publik yang menyerahkan isi database. Bucket-nya bisa [bucket terkelola Sakala](/docs/bucket-terkelola) atau bucket di penyedia lain.

**Cara B, unduh langsung.** Pakai ini kalau kamu tidak punya bucket. Proyek sementara menyediakan alamat unduhan yang dijaga token. Selama proyek itu ada, siapa pun yang memegang tokennya bisa mengunduh seluruh database.

Keduanya memakai contoh [`database-export`](https://github.com/gmedia/sakala-examples/tree/main/database-export) di repository `gmedia/sakala-examples`.

## Yang perlu disiapkan

- Peran pemilik atau anggota di workspace tempat database itu berada.
- Tempat untuk satu proyek lagi. Workspace pribadi punya [3 proyek](/docs/batas-pilot), workspace tim 2.
- Docker di laptop. Cek dengan `docker version`.
- Terminal Linux, macOS, atau WSL di Windows.
- Untuk cara A, bucket yang **privat** dengan ruang kosong yang cukup.

Buat folder yang hanya bisa kamu buka, lalu jalankan semua perintah di halaman ini dari dalamnya. Jangan membuatnya di dalam repository.

```bash
mkdir -m 700 isi-database && cd isi-database
```

## Langkah 1: buat proyek sementara

1. Di Console, buka **Proyek baru**. Pilih workspace yang sama dengan database-nya.
2. Buka tab **URL GitHub publik**, isi `https://github.com/gmedia/sakala-examples`, lalu tekan **Lanjut**.
3. Isi **Nama proyek**, misalnya `ambil-database`.
4. Buka **Pengaturan lanjutan**, lalu isi **Root directory** dengan `database-export`.
5. Lanjutkan sesuai caramu, dan **jangan tekan Buat dan deploy**, karena database-nya belum dipasang.

**Cara A.** Isi **Release command** di **Pengaturan lanjutan** dengan perintah ini:

```text
./upload.sh
```

Kalau bucket-nya di penyedia lain, tambahkan juga variabel ini di **Environment variable**. Untuk bucket Sakala, lewati bagian ini.

| Variabel                | Isi                                               |
| ----------------------- | ------------------------------------------------- |
| `AWS_ENDPOINT`          | Alamat S3 dari penyedia, harus diawali `https://` |
| `AWS_DEFAULT_REGION`    | Region dari penyedia                              |
| `AWS_BUCKET`            | Nama bucket                                       |
| `AWS_ACCESS_KEY_ID`     | Access key ID                                     |
| `AWS_SECRET_ACCESS_KEY` | Secret access key                                 |

**Cara B.** Kosongkan **Release command**. Buat token di terminal:

```bash
openssl rand -hex 32
```

Di **Environment variable**, tambahkan `EXPORT_TOKEN` dengan hasil perintah itu. Biarkan **Simpan sebagai secret** tercentang. Simpan tokennya di pengelola password, karena kamu membutuhkannya lagi di langkah 4. Token di bawah 32 karakter membuat proyeknya menolak menyala.

Setelah itu, tekan **Buat tanpa deploy**.

## Langkah 2: pasang database

1. Buka **Database** di sidebar, lalu pilih database yang isinya mau diambil.
2. Di **Proyek terpasang**, tekan **Pasang ke proyek**, pilih proyek sementara tadi, lalu tekan **Pasang database**. Proyek utamamu tetap terpasang.
3. Untuk cara A dengan bucket Sakala, buka **Bucket**, pilih bucket tujuannya, lalu pasang ke proyek sementara dengan cara yang sama.

## Langkah 3: deploy

Buka halaman proyek sementara, lalu tekan **Deploy sekarang**.

**Cara A.** Pengirimannya berjalan di tahap perintah rilis. Di **Logs**, tunggu sampai muncul baris seperti ini:

```text
[release] Mengambil isi database...
[release] Memeriksa berkas sampai habis...
[release] Mengunggah ke bucket...
[release] Selesai: database-export/database-20261229T031500Z.dump
[release] Ukuran: 57605147 byte
[release] SHA-256: 286928098a5a09a9607670ef3d4ac6c3db2fed8add124d0376fea7f8e9529697
```

Catat nama berkas dan SHA-256-nya. Kalau sebagian namanya tertulis `[REDACTED]`, lihat nama lengkapnya di bucket. Kalau perintah rilisnya gagal, tidak ada berkas yang masuk ke bucket. Untuk mengambil isi terbaru nanti, tekan **Redeploy**.

**Cara B.** Tunggu sampai deployment berhasil. Alamat proyeknya hanya menampilkan satu kalimat, dan itu wajar.

## Langkah 4: ambil berkasnya

**Cara A.** Buat berkas `bucket.env` di folder tadi, dengan lima baris ini. Kalau memakai bucket Sakala, pemilik workspace bisa menekan **Tampilkan secret key** di halaman bucket, lalu menempelkan seluruh isi **Untuk .env di laptop** ke berkas itu.

```ini
AWS_ENDPOINT=https://s3.sakala.app
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=NAMA_BUCKET
AWS_ACCESS_KEY_ID=ISI_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY=ISI_SECRET_ACCESS_KEY
```

Lalu unduh dengan [rclone](https://rclone.org). Ganti `NAMA_BERKAS` dengan nama di log, tanpa `database-export/`.

```bash
docker run --rm --env-file bucket.env --user "$(id -u):$(id -g)" -v "$PWD:/data" --entrypoint sh rclone/rclone:1 -c '
  rclone copyto --config "" --s3-provider Other --s3-env-auth \
    --s3-endpoint "$AWS_ENDPOINT" --s3-region "$AWS_DEFAULT_REGION" \
    ":s3:$AWS_BUCKET/database-export/NAMA_BERKAS" /data/toko.dump'
```

Cocokkan hasil perintah berikut dengan SHA-256 di log:

```bash
docker run --rm -v "$PWD:/data:ro" postgres:18-alpine sha256sum /data/toko.dump
```

**Cara B.** Buka alamat proyek di browser sampai kalimatnya muncul, supaya proyeknya tidak sedang [tidur](/docs/batas-pilot#proyek-tidur-setelah-30-menit-tanpa-pengunjung). Lalu jalankan perintah pertama, tempel tokennya, dan tekan Enter. Tokennya memang tidak tampil di layar, dan tidak tersimpan di riwayat terminal.

```bash
read -rs TOKEN
```

Salin alamat dari halaman proyek sementara di Console, lalu ganti `ALAMAT-PROYEKMU` dengan alamat itu. Jangan menebaknya dari nama proyek, karena Sakala bisa menambahkan angka di belakangnya. Kalau alamatnya salah, tokenmu terkirim ke proyek orang lain.

```bash
printf 'Authorization: Bearer %s\n' "$TOKEN" |
  curl --fail --proto '=https' -H @- -o toko.dump https://ALAMAT-PROYEKMU/download
unset TOKEN
```

Kalau `curl` menampilkan error, hapus berkasnya dan ulangi. Berkas yang terpotong tidak bisa dilanjutkan.

## Langkah 5: periksa sampai habis

Jangan lewati langkah ini, apa pun caranya. Perintah ini membaca seluruh isi berkas tanpa menulis ke database mana pun:

```bash
docker run --rm -v "$PWD:/data:ro" postgres:18-alpine \
  pg_restore -f /dev/null /data/toko.dump && echo "Berkas utuh"
```

Berkasmu lengkap kalau muncul **Berkas utuh**. Pesan `could not read from input file: end of file` berarti berkasnya terpotong, jadi ambil ulang.

Jangan menggantinya dengan `pg_restore --list`. Perintah itu hanya membaca daftar isi di awal berkas, jadi berkas yang terpotong tetap dianggap baik.

Kalau datanya penting, pulihkan juga ke laptop seperti di [bagian berikutnya](#memulihkan-di-laptop) dan lihat isinya sebelum menghapus apa pun.

## Langkah 6: bersihkan

1. Buka proyek sementara, tab **Pengaturan**, lalu **Zona berbahaya**. Tekan **Hapus proyek**, ketik namanya, lalu tekan **Hapus proyek ini**. Database dan bucket-mu tidak ikut terhapus. Untuk cara B, lakukan ini segera, karena alamat unduhannya baru tertutup setelah proyeknya dihapus.
2. Untuk cara A, hapus berkasnya dari bucket kalau tidak mau menyimpannya di sana. Di bucket Sakala, salinannya masih ada di backup sampai sekitar 14 hari.

   ```bash
   docker run --rm --env-file bucket.env --entrypoint sh rclone/rclone:1 -c '
     rclone deletefile --config "" --s3-provider Other --s3-env-auth \
       --s3-endpoint "$AWS_ENDPOINT" --s3-region "$AWS_DEFAULT_REGION" \
       ":s3:$AWS_BUCKET/database-export/NAMA_BERKAS"'
   ```

3. Hapus `bucket.env` dari laptop, karena isinya kunci bucket.

## Isi berkas dan tempat menyimpannya

Berkas ini memuat semua tabel dan isinya. Kalau aplikasimu punya pengguna, di dalamnya ada data pribadi mereka, misalnya nama, email, dan hash password. Berkasnya **tidak dienkripsi**, jadi siapa pun yang memegangnya bisa membaca semuanya.

- Simpan di disk yang terenkripsi atau di bucket privat, bukan di repository, grup chat, atau folder bersama.
- Hapus setelah tidak dibutuhkan. Data yang sudah dihapus dari aplikasi tetap ada di berkas ini.
- Kalau berkas atau tokennya sempat dipegang orang lain, anggap seluruh isi database sudah terbaca. Hapus proyek sementaranya dulu, lalu ganti secret yang tersimpan di dalam tabel dan beri tahu pengguna yang datanya terkena.

Yang **tidak** ikut adalah user database beserta password-nya, dan berkas yang disimpan aplikasimu di luar database, misalnya di bucket.

## Memulihkan di laptop

Jalankan PostgreSQL di Docker, lalu pulihkan berkasnya ke database baru bernama `toko`. Image `pgvector` dipakai karena memuat semua [extension yang tersedia di Sakala](/docs/database-terkelola#extension).

```bash
docker run -d --name toko-lokal -e POSTGRES_PASSWORD=lokal \
  -p 127.0.0.1:5433:5432 -v "$PWD:/data:ro" pgvector/pgvector:pg18
```

Tunggu beberapa detik sampai PostgreSQL menyala, lalu:

```bash
docker exec toko-lokal createdb -U postgres toko
docker exec toko-lokal pg_restore -U postgres -d toko \
  --no-owner --no-acl --exit-on-error /data/toko.dump
docker exec toko-lokal psql -U postgres -d toko -c '\dt+'
```

Perintah kedua tidak menampilkan apa pun kalau berhasil. Perintah ketiga menampilkan daftar tabelnya. Aplikasi di laptopmu bisa terhubung lewat `postgresql://postgres:lokal@127.0.0.1:5433/toko`.

Lakukan ini hanya dengan dump milikmu sendiri. Memulihkan dump ikut menjalankan fungsi yang ada di dalamnya, dan di sini semuanya berjalan sebagai superuser.

Setelah selesai, `docker rm -f -v toko-lokal` menghapus PostgreSQL itu beserta datanya.

## Memulihkan di penyedia lain

1. Buat database **kosong** di penyedia tujuan. Versinya harus PostgreSQL 17 atau lebih baru, dan sebaiknya 18.
2. Kalau kamu memakai extension `vector`, nyalakan dulu di sana, biasanya lewat panel penyedia atau dengan `CREATE EXTENSION vector;`. Extension lain dipasang sendiri saat pemulihan, asalkan penyedianya mengizinkan.
3. Simpan alamat database tujuan ke variabel. Tempel alamatnya setelah menjalankan perintah ini, lalu tekan Enter:

   ```bash
   read -rs TUJUAN && export TUJUAN
   ```

4. Pulihkan:

   ```bash
   docker run --rm -e TUJUAN -v "$PWD:/data:ro" postgres:18-alpine sh -c '
     pg_restore -l /data/toko.dump | grep -v "COMMENT - EXTENSION" > /tmp/isi.list
     pg_restore --no-owner --no-acl --exit-on-error \
       -L /tmp/isi.list -d "$TUJUAN" /data/toko.dump' && echo "Selesai"
   unset TUJUAN
   ```

Pemulihan berhasil kalau muncul **Selesai**. Kalau berhenti di tengah, kosongkan database tujuannya sebelum mencoba lagi.

- **Role dan kepemilikan.** User di Sakala bernama acak, `p_` diikuti huruf dan angka, dan tidak ada di tempat lain. `--no-owner` membuat semua tabel menjadi milik user yang memulihkan, dan `--no-acl` melewati hak akses lama.
- **Extension.** `permission denied to create extension` berarti extension itu harus dinyalakan dulu lewat penyedianya. Penyaring `COMMENT - EXTENSION` dibutuhkan karena user biasa tidak boleh mengubah keterangan extension milik admin, dan pemulihannya akan berhenti di situ.
- **Versi.** `pg_restore` versi 16 ke bawah menolak berkas ini dengan `unsupported version`. Perintah di atas selalu memakai versi 18. Kalau server tujuannya yang versi 16 ke bawah, pemulihan berhenti dengan `unrecognized configuration parameter "transaction_timeout"`.

Terakhir, bandingkan jumlah baris di beberapa tabel dengan aplikasi lama, lalu ganti `DATABASE_URL` aplikasimu ke database baru.

## Yang tidak bisa dengan cara ini

**Database yang Terkunci.** User-nya tidak bisa masuk, jadi `pg_dump` juga ditolak (`is not permitted to log in`). Jangan hapus database itu. [Minta admin Sakala menaikkan kuota](/docs/database-terkelola#meminta-kuota-database), lalu ambil isinya setelah terbuka.

**Database yang sangat besar.** Cara A harus selesai dalam 10 menit, atau deployment gagal dengan `release_command_timeout`. Di cara B, unduhan yang lebih lama dari 30 menit bisa terputus karena proyeknya tidur. Ruang berkas dan memori di container juga terbatas, termasuk untuk satu baris yang berisi berkas puluhan MB. Kalau punyamu sebesar itu, tanyakan dulu di [GitHub Discussions, kategori Q&A](https://github.com/gmedia/sakala/discussions/categories/q-a), tanpa menulis password atau isi datamu.

## Kalau gagal

| Pesan                                                  | Yang perlu dilakukan                                                                                                         |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `database belum dipasang` atau `bucket belum diatur`   | Ulangi [langkah 2](#langkah-2-pasang-database), lalu tekan **Redeploy**                                                      |
| `too many connections`                                 | Lima koneksi database sedang terpakai. Coba lagi saat aplikasimu sepi                                                        |
| `canceling statement due to lock timeout`              | Ada tabel yang sedang diubah, misalnya oleh migration. Coba lagi setelah selesai                                             |
| `query would be affected by row-level security policy` | Jalankan `ALTER TABLE nama_tabel NO FORCE ROW LEVEL SECURITY` lewat migration, ambil isinya, lalu nyalakan lagi              |
| `403` atau `AccessDenied` saat mengunggah              | Access key salah atau tidak boleh menulis ke bucket itu                                                                      |
| `connection refused` saat mengunggah                   | Alamat S3 salah, atau memakai port yang tidak bisa dijangkau dari Sakala. Pakai alamat `https://` tanpa nomor port           |
| `curl` dengan status `401`                             | Token salah. Tempel ulang tanpa spasi                                                                                        |
| `curl` dengan status `409`                             | Unduhan lain masih berjalan. Tunggu sampai selesai                                                                           |
| `curl` dengan status `502`                             | `pg_dump` gagal. Isi **Release command** dengan `./dump.sh > /dev/null`, tekan **Redeploy**, lalu baca alasannya di **Logs** |
| `curl` dengan status `503`                             | Proyek sedang tidur. Buka alamatnya di browser, lalu ulangi                                                                  |

Jangan pernah menulis perintah rilis yang mencetak hasil `pg_dump` ke layar. Output perintah rilis masuk ke log deployment, jadi isi database-mu ikut tersimpan di sana.

## Langkah berikutnya

Untuk database di luar Sakala, lanjut ke [Menghubungkan Database Eksternal](/docs/database-eksternal). Kalau database di Sakala sudah tidak dipakai, cara menghapusnya ada di [Database Terkelola](/docs/database-terkelola#melepas-dan-menghapus).
