---
title: Kebijakan Penggunaan Wajar versi 2 berlaku [TANGGAL BERLAKU]
description: Versi baru melarang proxy untuk lalu lintas orang lain dan pemindaian dari Sakala, dan menambahkan formulir laporan serta banding lewat Console.
# PLACEHOLDER: ganti dengan tanggal pengumuman.
publishedAt: 2099-01-01
lang: id
---

[Kebijakan Penggunaan Wajar](/penggunaan-wajar) versi `penggunaan-wajar-v2`
mulai berlaku [TANGGAL BERLAKU]. Sampai tanggal itu, yang berlaku masih `penggunaan-wajar-v1`. Mulai tanggal itu, Console meminta
persetujuanmu lagi. Selama kamu belum menyetujuinya, kamu tidak bisa membuat
proyek atau men-deploy, dan auto-deploy dilewati. Di Console, halaman selain Pengaturan baru terbuka setelah kamu menyetujuinya. Aplikasi yang sudah berjalan tidak dihentikan karena itu.

Yang berubah:

- Kamu tidak boleh menjalankan proxy, VPN, relay Tor, atau tunnel publik yang
  meneruskan lalu lintas orang lain. Reverse proxy di depan aplikasimu sendiri
  tetap boleh.
- Kamu tidak boleh memindai port atau alamat dari Sakala, juga kalau targetnya
  sistem milikmu. Lakukan dari komputermu sendiri.
- Koneksi keluar yang melewati batas dicatat. Saat versi ini mulai berlaku,
  kami belum menolaknya dan belum menangguhkan proyek secara otomatis. Nanti
  keduanya bisa dinyalakan, penangguhan otomatis hanya untuk pemindaian atau
  serangan yang jelas.
- Kalau proyekmu ditangguhkan, kamu bisa mengajukan banding dari halaman
  proyeknya di Console. Email tetap bisa dipakai.
- Kalau pelanggarannya berulang atau disengaja, kami bisa menangguhkan
  sekaligus semua proyek di workspace yang kamu miliki.
- Siapa pun bisa melaporkan penyalahgunaan lewat formulir di
  `sakala.dev/lapor`, tanpa akun.

Kami juga mengirim ringkasan ini ke email setiap akun yang sudah terverifikasi.
Pertanyaan bisa dikirim ke [`info@sakala.dev`](mailto:info@sakala.dev).
