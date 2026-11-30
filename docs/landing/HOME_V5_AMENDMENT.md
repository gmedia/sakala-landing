# Amandemen Beranda v5: judul literal, Console di layar pertama

Tanggal keputusan: 30 November 2026, oleh maintainer.
Berlaku untuk: beranda Bahasa Indonesia sejak PR ini. Beranda bahasa Inggris
menyusul dan sampai saat itu masih memakai susunan v4.

Amandemen ini menang atas dokumen lain di paket `docs/landing/` dan atas
`CLARITY_AMENDMENT.md` untuk hal yang diaturnya. Bagian lain paket tetap
mengikat: identitas merek, batas fakta, aturan gerak, dan aturan artefak.

## Yang berubah

1. **h1 dan judul bagian beranda wajib literal.** Judul menyebut pekerjaan
   atau fitur yang dibicarakan. `CLARITY_AMENDMENT.md` sebelumnya membolehkan
   headline puitis selama subheadline membawa fakta. Itu dicabut untuk
   beranda: h1-nya sekarang "Project di laptop, sekarang bisa dibuka orang
   lain."
2. **Kalimat puitis pindah ke penutup dan Filosofi.** "Setiap karya bermula
   sebagai kemungkinan." menjadi judul penutup beranda. Kalimat puitis lain
   yang dulu menjadi judul bab ("Sederhana tidak harus berarti tersembunyi.",
   "Yang membantu orang belajar seharusnya dapat ikut dipelajari.") tinggal
   di halaman Filosofi. Prinsip lainnya sudah ada di sana.
3. **Produk asli di layar pertama.** Demo beranda berupa tangkapan Console
   asli, bukan ilustrasi. Tangkapan diambil dari Console staging dengan akun
   demo, dipotong ke kolom utama supaya sidebar (email akun dan menu fitur
   yang belum tersedia) tidak ikut, dan diperbarui setiap rilis Console yang
   mengubah tampilannya. Skrip pengambilnya disimpan
   maintainer di luar repository ini, bersama akun demo staging.
4. **Susunan beranda** mengikuti Arah B dari riset 30 November 2026, ditambah
   tiga unsur Arah A:

   ```txt
   Hero          h1 literal, subjudul, satu aksi utama, syarat pilot,
                 tangkapan Ringkasan proyek (di HP satu panel statis)
   Cara kerja    tiga langkah + tangkapan deployment (tahapan dan log)
   Satu proyek   diagram web, worker, jadwal, database dan bucket (berlabel
                 pilot) + tangkapan jadwal + kemampuan lain berikon
   Saat gagal    kartu "Deployment gagal" di permukaan Eerie Black, satu-
                 satunya momen berani
   Terbuka       lima fakta yang bisa dibuka + tiga entri changelog terbaru
   FAQ           "Sebelum mendaftar", lima keberatan yang dijawab jujur
   Penutup       "Setiap karya bermula sebagai kemungkinan." + aksi diulang
   ```

5. **Ukuran.** Target sekitar 400 kata yang tampil di `main` (jawaban FAQ
   yang terlipat tidak dihitung) dan 6 sampai 7 layar desktop.
6. **Label pilar Produk berbahasa Indonesia:** Hubungkan, Bangun, Jaga,
   Jelajahi, Belajar (sebelumnya Create, Manifest, Operate, Explore, Learn).
7. **GMEDIA disebut dalam teks**, tanpa logo.

## Alasan

Pembaca utama beranda adalah mahasiswa dan anak magang yang datang dari HP
dan belum pernah deploy. Keputusan pertama mereka adalah "ini untukku dan aku
bisa", bukan "aku setuju dengan filosofinya". Di beranda v4 judul pertama
("Setiap karya bermula sebagai kemungkinan.") tidak menyebut kategori produk,
dan di HP subjudul yang menjelaskannya baru muncul setelah dua tombol. Situs
lain di kategori yang sama memperlihatkan produk di layar pertama dan
judulnya langsung menyebut pekerjaannya. Riset lengkapnya, termasuk tinggi
halaman dan jumlah kata 14 situs pembanding, disimpan maintainer di luar
repository ini (`REDESIGN_RISET_2026-11-30`).

Identitas Sakala tetap dibawa oleh artefaknya sendiri, yaitu tahap yang
bernama dan kartu gagal yang menjelaskan penyebabnya, bukan oleh judul yang
puitis.

## Yang tetap

- Batas fakta `CLARITY_AMENDMENT.md`: tanpa daftar framework, tanpa pesaing,
  tanpa "production-ready", tanpa angka atau testimoni yang tidak bisa
  dibuktikan. Ditambah dari brand kit: tanpa kata "gratis" dan klaim
  kecepatan; biaya pilot ditulis faktual ("bisa dipakai tanpa biaya").
- Fitur yang belum tersedia untuk semua orang selalu berlabel. Status di
  diagram beranda sama dengan halaman Produk.
- Gerak: teks tampil statis, hanya artefak yang menjadi, semua konten tampil
  tanpa JavaScript dan dengan `prefers-reduced-motion`.
- Token warna, Montserrat dan Inter, dan satu permukaan gelap untuk satu
  momen.
