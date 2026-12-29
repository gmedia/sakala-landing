---
title: Syarat Layanan versi 2 berlaku [TANGGAL BERLAKU]
description: Versi baru menyebut banding lewat Console dan penangguhan semua proyek di workspace yang kamu miliki sekaligus, dan memperbaiki serta melengkapi penjelasan yang sudah tidak sesuai.
# PLACEHOLDER: ganti dengan tanggal pengumuman.
publishedAt: 2099-01-01
lang: id
---

[Syarat Layanan](/syarat) versi `syarat-v2` mulai berlaku [TANGGAL BERLAKU],
bersama [Kebijakan Penggunaan Wajar](/penggunaan-wajar) versi
`penggunaan-wajar-v2`. Sampai tanggal itu, yang berlaku masih `syarat-v1`.
Mulai tanggal itu, Console meminta persetujuanmu atas keduanya sekaligus.
Selama kamu belum menyetujuinya, kamu tidak bisa membuat proyek atau
men-deploy, dan auto-deploy dilewati. Di Console, halaman selain Pengaturan baru terbuka setelah kamu menyetujuinya. Aplikasi yang sudah berjalan tidak dihentikan karena itu.

Yang berubah:

- Banding atas penangguhan proyek bisa diajukan dari halaman proyeknya di
  Console. Email tetap bisa dipakai.
- Kami bisa menangguhkan sekaligus semua proyek di workspace yang kamu miliki,
  termasuk workspace tim yang juga punya pemilik lain. Sebelumnya tertulis satu
  per satu.
- Kalau penangguhan dibuka, Sakala menyalakan lagi aplikasimu kalau bisa.
  Sebelumnya tertulis bahwa kamu selalu perlu men-deploy ulang.
- Pembaruan fakta: custom domain, worker, dan jadwal sudah tersedia dalam
  batas kuota workspace. Database, bucket, dan Valkey terkelola masih pilot
  terbatas untuk workspace yang mendapat kuota.
- Pembaruan fakta: lalu lintas keluar dari container sudah dibatasi. Aplikasi
  bisa menjangkau internet publik, tetapi tidak jaringan privat, port SMTP 25,
  atau port lain di server Sakala selain 80 dan 443, kecuali untuk layanan
  terkelola yang kamu pasang.
- Berkas di dalam container juga hilang saat proyek tidur, di-restart, atau
  crash. Sebelumnya hanya disebut saat deploy baru selesai.
- Sebelum kamu menyetujui versi baru, yang terbuka di Console hanya
  Pengaturan, tempat mengunduh salinan data dan menghapus akun. Sebelumnya
  tertulis bahwa kamu juga tetap bisa membaca data, membatalkan deployment,
  dan menghapus proyek.
- Penjelasan yang dilengkapi: alamat layanan, masa simpan log, proyek tidur,
  backup, siapa yang bisa melihat datamu, dan syarat menghapus akun.

Kami juga mengirim ringkasan ini ke email setiap akun yang sudah terverifikasi.
Pertanyaan bisa dikirim ke [`info@sakala.dev`](mailto:info@sakala.dev).
