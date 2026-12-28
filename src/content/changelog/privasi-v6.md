---
title: Pemberitahuan Privasi versi 6 berlaku 5 Januari 2027
description: Versi baru Pemberitahuan Privasi menjelaskan token API, verifikasi dua langkah, pencatatan pemakaian, alert Telegram, dan halaman status. Mulai berlaku 5 Januari 2027.
publishedAt: 2026-12-29
lang: id
---

[Pemberitahuan Privasi](/privasi) versi `privasi-v6` mulai berlaku 5 Januari 2027. Sampai
tanggal itu, yang berlaku masih `privasi-v5`. Pemberitahuan ini tidak meminta
persetujuanmu, dan kamu tidak perlu melakukan apa pun.

Yang berubah:

- Ada bagian baru tentang token API, yaitu kunci yang kamu buat supaya CLI,
  CI, atau agent AI bisa membuka satu workspace. Token disimpan sebagai hash
  bersama nama, izin, masa berlaku, serta waktu, alamat IP, dan user agent
  pemakaian terakhirnya. API tidak pernah mengirim nilai secret ke token.
  Token yang berakhir dihapus 30 hari kemudian.
- Ada bagian baru tentang verifikasi dua langkah, yaitu kode dari aplikasi
  autentikator saat masuk. Secret-nya disimpan terenkripsi dan kode
  cadangannya sebagai hash, sampai kamu mematikannya, admin meresetnya, atau
  akunmu dihapus. Admin Sakala bisa melihat apakah fitur ini menyala dan bisa
  meresetnya setelah memastikan identitasmu. Pemilik tim bisa melihat apakah
  setiap anggotanya memakainya, dan bisa mewajibkannya untuk seluruh tim.
- Sakala akan mencatat pemakaian setiap proyek dan workspace per hari: lama
  container, job, dan build berjalan, batas memory, pemakaian CPU, dan ukuran
  penyimpanan. Data ini disimpan 13 bulan untuk merencanakan kapasitas dan
  menyiapkan penagihan. Semua anggota workspace bisa melihatnya, dan pemakaian
  workspace-mu ikut di salinan data yang kamu unduh. Kalau proyek dihapus,
  catatannya tersisa sebagai ID tanpa nama sampai workspace-nya dihapus atau
  masa simpannya habis.
- Pemilik dan anggota workspace bisa mendapat notifikasi di Console saat kuota
  hampir atau sudah habis, dan pemiliknya juga lewat email. Keduanya bisa
  dimatikan di pengaturan notifikasi.
- Kalau email akunmu alamat kampus `.ac.id` dan kamu belum pernah memakai
  verifikasi email kampus, Sakala bisa mengirim satu email ajakan untuk
  memakainya. Kamu tetap memulainya sendiri, dan waktu pengirimannya dicatat
  supaya ajakannya tidak dikirim dua kali. Kalau tidak mau menerimanya, tulis
  ke `privacy@sakala.dev`.
- Alert operasional dikirim ke grup Telegram privat pengelola Sakala. Isinya
  nama server dan layanan yang bermasalah, dan bisa memuat nama custom domain
  yang sertifikatnya bermasalah, tetapi tidak memuat data akun atau log
  aplikasi. Telegram masuk ke daftar pihak lain.
- Halaman status Sakala dan pemeriksaannya berjalan di GitHub, jadi GitHub
  mencatat alamat IP pengunjung halaman itu.
- Pelengkap: server mencatat sebagian koneksi keluar dari container proyek
  yang diblokir atau melewati batas jumlah koneksi, termasuk alamat IP dan
  port tujuannya, tetapi tidak isi koneksinya. Log ini disimpan paling lama 14
  hari.
- Pelengkap: server yang menjalankan aplikasimu menyimpan salinan mentah log
  setiap container. Baris yang lebih tua dari 7 hari dibersihkan sekali
  sehari, tetapi container yang sedang berjalan saat pembersihan bisa
  menyimpan baris yang lebih tua, dan itu biasa terjadi kalau log-nya sedikit.
  Salinan itu hanya bisa dijangkau pengelola server, dan terhapus saat
  container-nya diganti atau dihapus, misalnya saat aplikasi di-deploy ulang.
- Perbaikan: jejak audit juga mencatat alamat IP dan user agent untuk beberapa
  tindakanmu di Console, yaitu rollback, deploy commit tertentu, restart,
  perubahan proses worker dan jadwal, menjalankan atau menghentikan jadwal
  secara manual, dan verifikasi email kampus. Sebelumnya tertulis hanya untuk
  tindakan admin. Perubahan email dan kata sandi kini juga dicatat, tanpa
  isinya. Jejak audit belum punya batas waktu simpan.
- Pelengkap: tabel data kini menyebut metrik CPU, memory, dan restart proyek,
  yang disimpan 24 jam untuk data per menit dan 30 hari untuk data per jam.
  Daftar catatan yang disimpan Console di browser juga dilengkapi.

Kami juga mengirim ringkasan ini ke email setiap akun yang sudah terverifikasi.
Pertanyaan bisa dikirim ke [`privacy@sakala.dev`](mailto:privacy@sakala.dev).
