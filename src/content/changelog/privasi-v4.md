---
# PLACEHOLDER, belum diputuskan: judul memakai [TANGGAL BERLAKU] (usulan
# 14 Desember 2026), dan publishedAt adalah hari pengumuman (usulan
# 7 Desember 2026, setelah privasi-v3 berlaku).
title: Pemberitahuan Privasi versi 4 berlaku [TANGGAL BERLAKU]
description: Versi baru Pemberitahuan Privasi menjelaskan Valkey terkelola, custom domain, dan verifikasi email kampus. Mulai berlaku [TANGGAL BERLAKU].
publishedAt: 2026-12-07
lang: id
---

[Pemberitahuan Privasi](/privasi) versi `privasi-v4` mulai berlaku [TANGGAL BERLAKU]. Sampai
tanggal itu, yang berlaku masih `privasi-v3`. Pemberitahuan ini tidak meminta
persetujuanmu, dan kamu tidak perlu melakukan apa pun.

Yang berubah:

- Ada bagian baru tentang Valkey terkelola, yaitu penyimpanan data di memori
  untuk cache, antrean job, dan sesi. Isi Valkey adalah datamu dan data
  pengguna aplikasimu, disimpan di server Sakala sendiri, dan hanya bisa
  dijangkau dari proyek yang memasangnya, tidak dari internet.
- Valkey mode persisten di-backup setiap malam dalam bentuk terenkripsi, dan
  salinannya disimpan sekitar 14 hari. Mode cache tidak di-backup, dan isinya
  bisa hilang kapan saja. Password Valkey hanya bisa dibuka pemilik workspace
  dan admin Sakala, dan setiap pembukaannya dicatat.
- Menghapus Valkey langsung menghapus isinya dari server, tetapi salinan mode
  persisten masih ada di backup sekitar 14 hari. Valkey tidak ikut terhapus
  saat proyek dihapus. Valkey di workspace pribadi ikut dihapus saat akunmu
  dihapus.
- Ada bagian baru tentang custom domain. Untuk menerbitkan sertifikat TLS, nama
  domainmu dikirim ke Let's Encrypt, yang berkedudukan di Amerika Serikat, dan
  setiap sertifikat tercatat di log Certificate Transparency yang terbuka untuk
  umum dan tidak bisa dihapus.
- DNS custom domain diperiksa ulang setiap 6 jam. Domain yang pemeriksaannya
  terus gagal selama 72 jam dinonaktifkan dengan pemberitahuan email, tidak
  dihapus.
- Ada bagian baru tentang verifikasi email kampus .ac.id, yang memberi workspace pribadimu satu database kecil. Alamat email kampus disimpan terpisah dari email akun, dibuktikan dengan kode 6 digit, dan dikosongkan saat verifikasinya berakhir. Verifikasi berlaku 12 bulan, dan setelah masa tenggang 30 hari database-nya dikunci, tidak dihapus.
- Tabel data kini menyebut proses worker, jadwal, dan riwayat run jadwal:
  perintah yang kamu tulis, 100 run terbaru per jadwal, dan jadwal yang
  langsung dihapus saat proyeknya dihapus.

Kami juga mengirim ringkasan ini ke email setiap akun yang sudah terverifikasi.
Pertanyaan bisa dikirim ke [`privacy@sakala.dev`](mailto:privacy@sakala.dev).
