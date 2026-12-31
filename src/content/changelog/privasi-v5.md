---
title: Pemberitahuan Privasi versi 5 berlaku 29 Desember 2026
description: Versi baru Pemberitahuan Privasi menjelaskan pencarian log runtime, pemeriksaan uptime, dan pemeriksaan DNS untuk crawler. Mulai berlaku 29 Desember 2026.
publishedAt: 2026-12-22
lang: id
---

[Pemberitahuan Privasi](/privasi) versi `privasi-v5` mulai berlaku 29 Desember 2026. Sampai
tanggal itu, yang berlaku masih `privasi-v4`. Pemberitahuan ini tidak meminta
persetujuanmu, dan kamu tidak perlu melakukan apa pun.

Yang berubah:

- Log runtime, yaitu apa yang ditulis aplikasimu dan proses worker-nya ke
  stdout dan stderr selama berjalan, disimpan 7 hari sejak setiap baris
  ditulis, juga selama deployment-nya masih berjalan. Setiap proyek menyimpan
  paling banyak 4 MB log runtime per hari, dan baris di atas batas itu tidak
  disimpan.
- Log runtime bisa dicari di semua deployment proyek. Log proyek bisa dibaca
  semua anggota workspace pemilik proyek, termasuk pengamat, serta admin
  Sakala.
- Selama aplikasimu berjalan, Sakala membuka halaman utamanya (GET /) dari
  dalam server setiap menit dengan User-Agent sakala-uptime. Yang disimpan
  hanya hasil terakhirnya, seperti kode status HTTP atau alasan pemeriksaan
  gagal, serta catatan gangguan, yang dihapus 30 hari setelah gangguan
  berakhir. Isi jawaban aplikasi tidak pernah disimpan.
- Kalau aplikasimu berhenti menjawab lalu menjawab lagi, pemilik workspace dan
  orang yang memicu deployment-nya, selama ia masih pemilik atau anggota
  workspace, mendapat email, yang bisa dimatikan di pengaturan notifikasi.
  Email itu tidak pernah memuat isi jawaban aplikasi atau potongan log.
- Log tidak ikut dicadangkan, jadi log tidak kembali kalau Sakala dipulihkan
  dari backup.
- Saat aplikasimu tidur, Sakala Edge memeriksa alamat IP permintaan yang
  mengaku sebagai Googlebot atau bingbot lewat DNS sebelum membangunkan
  aplikasinya. Pemeriksaan itu lewat resolver DNS publik Google Public DNS
  atau Cloudflare DNS. Untuk alamat yang tidak lolos, log Edge hanya mencatat
  jaringannya, bukan alamat lengkapnya, dan log Edge disimpan paling lama 14
  hari.
- Perbaikan: nilai variabel yang bukan secret terlihat oleh semua anggota
  workspace, termasuk pengamat. Nilai secret hanya bisa dibuka pemilik dan
  anggota workspace, bukan pengamat, serta admin Sakala.

Kami juga mengirim ringkasan ini ke email setiap akun yang sudah terverifikasi.
Pertanyaan bisa dikirim ke [`privacy@sakala.dev`](mailto:privacy@sakala.dev).
