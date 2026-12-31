---
title: Mencoba Branch Sebelum Live
description: Buat proyek kedua dari repository yang sama dengan branch lain, supaya perubahan bisa dicoba di alamatnya sendiri sebelum masuk ke aplikasi yang dipakai pengunjung.
track: panduan
section: Panduan deploy
order: 4.6
---

# Mencoba Branch Sebelum Live

Kamu bisa mencoba perubahan di alamat terpisah sebelum pengunjung melihatnya. Caranya, buat proyek kedua dari repository yang sama, tetapi dengan branch lain. Aplikasi yang sudah live tidak ikut berubah.

Di panduan ini, **proyek utama** adalah proyek yang dipakai pengunjung, dari branch `main`. **Proyek uji** adalah proyek kedua, dari branch yang sedang kamu kerjakan. Kalau branch utamamu bernama lain, sesuaikan.

> **Status per 28 Desember 2026.** Sakala tidak membuat alamat sendiri untuk setiap pull request. Proyek uji kamu buat dan hapus sendiri. Langkah di bawah ditulis dari kode Console terbaru. Kalau tampilan di layarmu berbeda, ceritakan lewat menu **Kirim masukan** di Console.

## Kapan ini berguna

Proyek uji cocok untuk perubahan yang perlu dicoba di server atau dilihat orang lain dulu, misalnya tampilan baru yang mau ditunjukkan ke teman satu tim, versi framework yang baru, atau migration database.

Untuk perubahan kecil yang sudah kamu coba di laptop, proyek uji biasanya tidak perlu. Kalau versi baru ternyata bermasalah, kamu bisa [kembali ke versi sebelumnya](/docs/rollback-dan-restart).

## Yang perlu disiapkan

- **Proyek utama yang sudah berjalan.** Kalau belum ada, mulai dari [Deploy Pertamamu](/docs/deploy-pertama).
- **Branch yang sudah di-push ke GitHub,** misalnya `fitur-keranjang`.
- **Sisa kuota satu proyek** di workspace. Proyek uji dihitung seperti proyek biasa.
- **Nilai khusus uji** untuk variabel aplikasimu, termasuk database uji kalau aplikasinya memakai database.

## Langkah 1: buat proyek uji

1. Di halaman **Proyek**, tekan **Buat proyek**, lalu pilih repository yang sama dengan proyek utama. Pakai **Dari GitHub** kalau kamu ingin push berikutnya di-deploy otomatis. Tekan **Lanjut**.
2. Ganti **Nama proyek**, misalnya `toko-kopi-uji`. Alamat proyek dibuat dari nama ini, dan calonnya tampil di **Domain preview**.
3. Di **Branch**, ganti pilihan bawaan dengan branch yang mau dicoba.
4. Nyalakan **Auto-deploy** kalau setiap push ke branch itu harus langsung di-deploy.
5. Buka **Pengaturan lanjutan**, lalu samakan isinya dengan proyek utama, misalnya Root directory dan Release command. Pengaturan, worker, dan jadwal proyek utama tidak ikut tersalin.

Biarkan halaman ini terbuka. Variabelnya diisi di langkah 2, sebelum kamu menekan **Buat dan deploy**.

## Langkah 2: isi nilai uji, lalu deploy

Proyek uji mulai tanpa variabel, database, Valkey, atau bucket dari proyek utama. Isi variabelnya di bagian **Environment variable**, dengan tiga aturan:

- **Jangan pakai database production.** Kode yang belum selesai bisa mengubah atau menghapus data pengguna, dan Release command seperti `php artisan migrate --force` langsung mengubah tabelnya. Buat database lain untuk uji, di Sakala kalau workspace-mu punya [kuota database](/docs/database-terkelola) atau di [penyedia luar](/docs/database-eksternal).
- **Jangan pakai key production.** Untuk pembayaran, email, dan layanan lain, pakai key mode uji dari penyedianya. Kalau kamu memakai **Tempel dari .env**, pastikan isinya bukan nilai production.
- **Ganti variabel yang berisi alamat,** misalnya `APP_URL`, alamat API, dan alamat kembali untuk login GitHub atau Google. Kalau `VITE_API_BASE_URL` masih menunjuk API production, versi uji akan mengubah data sungguhan.

Lalu tekan **Buat dan deploy**. Kelanjutannya sama seperti [deploy pertama](/docs/deploy-pertama#langkah-5-tahap-deploy).

Kalau setelah itu muncul tahap **Persiapan**, periksa dulu sebelum menekan **Deploy sekarang**. Sebagian besar variabel dari `.env.example` di repository sudah terisi di sana, jadi pastikan tidak ada alamat atau nilai production. Kalau Sakala menawarkan database, pilih **Buat database baru untuk proyek ini**, **Pakai database yang sudah ada** kalau database ujinya sudah kamu buat di Sakala, atau **Tanpa database** kalau kamu memakai penyedia luar.

Database terkelola, Valkey, dan bucket juga bisa dipasang nanti lewat **Pasang ke proyek** di halamannya masing-masing, lalu tekan **Redeploy** di proyek uji. Satu database bisa dipasang ke beberapa proyek, jadi jangan memasang milik proyek utama ke proyek uji.

## Langkah 3: coba dan perbaiki

Buka alamat proyek uji, lalu coba perubahannya. Alamat ini **publik**: siapa pun yang mengetahuinya bisa membukanya, dan Sakala tidak memasang password di depannya. Jangan menaruh data pribadi atau rahasia di sana.

Kalau **Auto-deploy** menyala, push ke branch itu memperbarui proyek uji. Kalau tidak, tekan **Redeploy** di halaman proyek uji. Push ke branch ini tidak men-deploy proyek utama, karena setiap proyek hanya mengikuti branch-nya sendiri.

## Langkah 4: bawa perubahan ke aplikasi live

1. Kalau perubahanmu butuh variabel baru, tambahkan dulu di proyek utama dengan nilai production.
2. Tunggu sampai deployment proyek uji selesai, lalu merge branch-mu ke `main` di GitHub.
3. Kalau **Auto-deploy** proyek utama menyala, merge itu memulai deployment baru. Kalau mati, atau deployment-nya tidak muncul di **Riwayat**, tekan **Redeploy** di proyek utama.

Menunggu membuat versi baru aplikasi live lebih cepat jadi, terutama di workspace tim, karena bawaannya hanya satu deployment yang diproses bersamaan. Kalau merge-mu masuk saat batas itu penuh, push-nya menunggu giliran dan deployment-nya mulai sendiri setelah ada tempat.

Proyek utama menjalankan deployment-nya sendiri dari `main`, dengan variabel dan database miliknya. Jadi periksa lagi aplikasi live setelah deployment berhasil.

## Langkah 5: hapus proyek uji

Buka proyek uji, tab **Pengaturan**, lalu **Zona berbahaya**. Tekan **Hapus proyek**, ketik nama proyeknya, lalu tekan **Hapus proyek ini**. Pastikan namanya nama proyek uji, karena penghapusan tidak bisa dibatalkan.

- **Yang hilang:** aplikasinya berhenti, dan variabel, riwayat deployment, log, jadwal, serta custom domain proyek itu tidak bisa dibuka lagi. Datanya dihapus permanen setelah 30 hari, dan selama itu proyeknya tidak bisa dipulihkan. Alamat `sakala.app`-nya juga tidak bisa dipakai lagi.
- **Yang tetap ada:** repository dan branch di GitHub, serta database, Valkey, dan bucket. Ketiganya hanya dilepas dari proyek dan tetap memakai kuota, jadi hapus sendiri yang dibuat khusus untuk uji.

Kuota proyeknya langsung bisa dipakai lagi. Kalau kamu masih punya branch lain untuk dicoba, proyek uji tidak perlu dihapus: ganti **Branch** di **Pengaturan**, bagian **Umum**, tekan **Simpan perubahan**, lalu **Redeploy**. Alamatnya tetap sama.

## Batasnya

- **Memakai kuota workspace.** Bawaannya 3 proyek di workspace pribadi dan 2 di workspace tim. Container yang berjalan, deployment bersamaan, dan build per jam juga dihitung bersama proyek lain. Kalau batas container penuh, proyek utama yang sedang tidur tidak bisa bangun, jadi hapus proyek uji begitu selesai. Angka lengkapnya ada di [Batas Pilot](/docs/batas-pilot).
- **Satu proyek, satu branch, satu alamat `sakala.app`.** Untuk mencoba dua branch bersamaan, kamu butuh dua proyek uji.
- **Tidak mengikuti pull request.** Membuka pull request tidak membuat proyek uji, dan menutup atau me-merge-nya tidak menghapus proyek itu. Kalau branch-nya dihapus di GitHub, proyek uji tetap berjalan dengan versi terakhirnya, tetapi tidak bisa di-deploy ulang dari branch itu.
- **Auto-deploy hanya untuk repository dari GitHub App.** Proyek dari **URL GitHub publik** di-deploy lewat **Redeploy**.

## Langkah berikutnya

Aturan variabel saat build dan saat aplikasi berjalan ada di [Variabel dan Secret](/docs/variabel-dan-secret). Kalau perubahanmu berisi migration, baca juga [Database dan Perintah Rilis](/docs/perintah-rilis).
