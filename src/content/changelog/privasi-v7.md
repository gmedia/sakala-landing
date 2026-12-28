---
title: Pemberitahuan Privasi versi 7 berlaku [TANGGAL BERLAKU]
description: Versi baru Pemberitahuan Privasi menjelaskan laporan penyalahgunaan, banding, hitungan koneksi keluar, kemungkinan penangguhan otomatis, dan verifikasi kampus saat mendaftar.
# PLACEHOLDER: ganti dengan tanggal pengumuman.
publishedAt: 2099-01-01
lang: id
---

[Pemberitahuan Privasi](/privasi) versi `privasi-v7` mulai berlaku
[TANGGAL BERLAKU]. Sampai tanggal itu, yang berlaku masih `privasi-v6`.
Pemberitahuan ini tidak meminta persetujuanmu. Kebijakan Penggunaan Wajar dan
Syarat Layanan yang berubah di tanggal yang sama memintanya, dan perubahannya
ada di entri masing-masing.

Yang berubah:

- Ada bagian baru tentang laporan penyalahgunaan. Formulir di
  `sakala.dev/lapor` menyimpan alamat yang dilaporkan, isi laporan, serta nama
  dan email pelapor kalau diisi. Laporan hanya bisa dibuka admin Sakala dan
  dihapus 12 bulan setelah ditutup. Alamat IP pelapor tidak disimpan bersama
  laporannya.
- Kalau pelapor mengisi email, ia mendapat tanda terima berisi nomor dan
  kategori laporan. Identitas pelapor tidak diberikan ke pengelola proyek yang
  dilaporkan, kecuali hukum mewajibkannya.
- Formulir itu memakai Cloudflare Turnstile untuk memeriksa bahwa pengirimnya
  bukan bot, jadi Cloudflare memproses alamat IP dan data teknis browser
  pengunjungnya. Isian formulir juga disimpan sementara di tab browser saat
  dikirim.
- Kalau proyekmu ditangguhkan dan kamu mengajukan banding, Sakala menyimpan
  isi banding, siapa pengajunya, dan jawabannya sampai 12 bulan setelah
  diputuskan. Pemilik dan anggota workspace bisa melihatnya, dan banding yang
  kamu kirim ikut di salinan data yang kamu unduh.
- Sakala akan mencatat jumlah koneksi keluar setiap proyek per menit, tanpa
  alamat tujuannya, dan menyimpannya 14 hari. Sakala juga akan memeriksa
  container yang lama memakai hampir seluruh batas CPU-nya. Temuannya masuk ke
  antrean admin.
- Penangguhan otomatis belum menyala saat versi ini mulai berlaku. Nanti kami
  bisa menyalakannya untuk pola yang jelas seperti pemindaian. Keputusan
  seperti itu bisa keliru, jadi kamu diberi tahu dan berhak meminta orang
  meninjaunya lewat banding.
- Alert di Telegram bisa memuat nomor laporan, kategori, sumber, dan slug
  proyek, tetapi tidak memuat isi laporan atau identitas pelapor.
- Laporan tentang proyekmu tidak ikut di salinan datamu, karena bisa
  mengungkap pelapornya. Laporan, temuan, dan catatan banding tetap ada
  setelah proyek atau akunmu dihapus, sampai masa simpannya habis. Jawaban
  atas banding yang diterima juga tetap ada di jejak audit.
- Kalau kamu mendaftar dengan email dan kata sandi memakai alamat kampus
  `.ac.id`, tombol yang memverifikasi email akunmu juga menyalakan verifikasi
  kampus, tanpa kode. Halaman dan email verifikasinya menyebutkan hal itu, dan
  kamu bisa melepasnya kapan saja di Pengaturan, tab Kampus. Akun yang masuk
  lewat GitHub atau Google dan akun yang emailnya sudah terverifikasi sebelumnya
  tetap memakai kode.

Kami juga mengirim ringkasan ini ke email setiap akun yang sudah terverifikasi.
Pertanyaan bisa dikirim ke [`privacy@sakala.dev`](mailto:privacy@sakala.dev).
