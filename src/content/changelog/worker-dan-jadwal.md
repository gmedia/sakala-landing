---
title: Worker dan jadwal untuk setiap proyek
description: Proyek kini bisa menjalankan proses kedua seperti queue worker, dan perintah terjadwal sebagai container sekali jalan, langsung dari Pengaturan.
publishedAt: 2026-11-30T08:06:00+07:00
lang: id
---

Mulai hari ini, **Pengaturan > Proses** bisa menambah worker: proses kedua dari
image yang sama dengan web, misalnya `php artisan queue:work`, tanpa alamat
publik. Worker ikut deploy, ikut rollback, dan ikut tidur bersama proyeknya.
Lognya terpisah dari log web.

**Pengaturan > Jadwal** menjalankan perintah dengan ekspresi cron, misalnya
membersihkan data lama setiap malam. Setiap run berjalan di container sekali
jalan dari versi yang sedang melayani, dengan batas waktu, riwayat 100 run
terakhir, dan log 7 hari. Jadwal yang gagal 10 kali berturut-turut dijeda dan
pemiliknya diberi tahu.

Setiap workspace bisa memakai 1 container worker dan 2 jadwal aktif, dengan
jarak antar-run paling cepat 15 menit. Contoh lengkapnya ada di
[`laravel-queue`](https://github.com/gmedia/sakala-examples/tree/main/laravel-queue),
dan panduannya di [Worker dan Jadwal](/docs/worker-dan-jadwal).
