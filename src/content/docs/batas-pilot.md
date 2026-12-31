---
title: Batas Pilot
description: Sakala hosted sedang dalam tahap pilot. Siapa pun bisa mendaftar dan memakainya tanpa biaya, dengan batas proyek, container, build per jam, dan sleep otomatis.
track: panduan
section: Mulai
order: 1.5
---

# Batas Pilot

Sakala hosted sedang dalam tahap pilot. Siapa pun bisa [mendaftar di Console](https://app.sakala.dev/register) dan memakainya tanpa biaya, dengan batas yang tertulis di halaman ini. Belum ada jaminan uptime, jadi Sakala belum cocok untuk aplikasi yang penting.

> **Status per 23 November 2026, ditambah worker dan jadwal per 30 November 2026, serta custom domain per 14 Desember 2026.** Angka di bawah adalah nilai default untuk workspace tanpa profil batas khusus. Perubahan batas kami umumkan di [Changelog](/changelog) sebelum berlaku.

## Batas per workspace

Setiap akun mendapat satu workspace pribadi saat mendaftar. Workspace adalah tempat proyek disimpan, dan batasnya dihitung per workspace.

| Batas                                         | Workspace pribadi | Workspace tim |
| --------------------------------------------- | ----------------- | ------------- |
| Proyek                                        | 3                 | 2             |
| Container yang berjalan bersamaan             | 3                 | 2             |
| Deployment yang diproses bersamaan            | 2                 | 1             |
| Build per jam (dihitung 60 menit ke belakang) | 20                | 20            |
| Replika per proyek                            | 1                 | 1             |
| Database terkelola                            | 0                 | 0             |
| Bucket terkelola                              | 0                 | 0             |
| Valkey terkelola                              | 0                 | 0             |
| Container worker                              | 1                 | 1             |
| Jadwal aktif                                  | 2                 | 2             |
| Run jadwal yang berjalan bersamaan            | 1                 | 1             |
| [Custom domain](/docs/custom-domain)          | 1                 | 1             |

Satu akun bisa memiliki sampai 2 workspace tim. Admin Sakala bisa memberi workspace tertentu batas yang berbeda lewat profil batas, misalnya replika lebih dari satu, atau kuota [database terkelola](/docs/database-terkelola) dan [bucket terkelola](/docs/bucket-terkelola) yang sedang dalam pilot terbatas.

Setiap container worker juga memakai satu slot container yang berjalan bersamaan. Jarak antar-run sebuah jadwal paling dekat 15 menit. Rinciannya ada di [Worker dan Jadwal](/docs/worker-dan-jadwal#batas).

Untuk batas build per jam, setiap deployment yang mem-build image dihitung, termasuk yang gagal. [Redeploy tanpa build](/docs/variabel-dan-secret#redeploy-tanpa-build), yang memakai ulang image yang sedang dipakai, tidak dihitung. Kalau batasnya tercapai, deployment baru ditolak sampai deployment paling lama di 60 menit terakhir keluar dari hitungan. Push yang seharusnya memicu deploy otomatis pada saat itu menunggu giliran, dan deployment-nya mulai sendiri setelah ada tempat. Hanya push terbaru yang menunggu, paling lama 24 jam. Kalau akhirnya tidak bisa di-deploy, kamu mendapat notifikasi.

## Batas per container

| Batas                       | Default                               | Maksimum yang bisa diatur |
| --------------------------- | ------------------------------------- | ------------------------- |
| Memory                      | 256 MB                                | 512 MB                    |
| CPU                         | 0,5 core                              | 1 core                    |
| Jumlah proses               | 128                                   | 256                       |
| Waktu build                 | 10 menit                              | —                         |
| Waktu start sampai sehat    | 2 menit                               | —                         |
| Waktu total satu deployment | 15 menit                              | —                         |
| Log build                   | 7 hari, maksimal 10 MB per deployment | —                         |

Log runtime, yaitu yang ditulis aplikasimu selama berjalan, disimpan 7 hari dengan batas 4 MB per proyek per hari. Rinciannya ada di [Log dan Uptime](/docs/log-dan-uptime#batas-4-mb-per-hari).

## Proyek tidur setelah 30 menit tanpa pengunjung

Proyek yang tidak dikunjungi selama 30 menit ditidurkan supaya kapasitas pilot bisa dipakai bersama. Alamatnya tetap sama. Pengunjung berikutnya melihat halaman **Proyek sedang dinyalakan**, dan aplikasinya terbuka sendiri begitu siap. Kamu juga bisa membangunkannya dari Console.

Aplikasimu dihentikan saat tidur dan dijalankan lagi saat bangun, jadi apa pun yang hanya tersimpan di memory aplikasi, misalnya sesi login yang tidak disimpan di database, ikut hilang. Berkas yang ditulis ke dalam container juga hilang, lihat [Penyimpanan File](/docs/penyimpanan-file).

## Yang belum ada selama pilot

- Jaminan uptime, SLA, atau pemulihan data.
- Penyimpanan tetap di dalam container. Berkas yang ditulis aplikasi, termasuk SQLite dan hasil upload, hilang setiap kali container berhenti: saat proyek tidur, di-restart, atau crash, dan setiap kali ada deploy baru. Untuk data, pakai database, yaitu [database eksternal](/docs/database-eksternal) atau [database terkelola](/docs/database-terkelola) kalau workspace-mu sudah mendapat kuotanya.
- Database terkelola untuk semua workspace. Database PostgreSQL baru dibuka sebagai pilot terbatas, lihat [Database Terkelola](/docs/database-terkelola).
- Bucket terkelola untuk semua workspace. Bucket S3 untuk berkas baru dibuka sebagai pilot terbatas, lihat [Bucket Terkelola](/docs/bucket-terkelola). Sampai itu, simpan berkas di object storage di luar Sakala seperti di [Penyimpanan File](/docs/penyimpanan-file).
- Valkey terkelola untuk semua workspace. Penyimpanan key-value kompatibel Redis baru dibuka sebagai pilot terbatas, lihat [Valkey Terkelola](/docs/valkey-terkelola).
- Jalur isolasi tersendiri untuk build. Aplikasi sudah berjalan di sandbox gVisor dan lalu lintas keluarnya dibatasi, tetapi selama pilot jangan menyimpan data sensitif di Sakala.

## Aturan yang mengikat

Hak dan kewajibanmu saat memakai Sakala diatur di [Syarat Layanan](/syarat) dan [Kebijakan Penggunaan Wajar](/penggunaan-wajar). Pertanyaan soal batas bisa dikirim ke [`info@sakala.dev`](mailto:info@sakala.dev).

Siap mencoba? Ikuti [Deploy Pertamamu](/docs/deploy-pertama).
