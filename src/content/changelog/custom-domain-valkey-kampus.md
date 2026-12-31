---
title: Custom domain, verifikasi email kampus .ac.id, dan pilot Valkey terkelola
description: Pembaruan Pemberitahuan Privasi privasi-v4 mulai berlaku. Setiap workspace kini bisa memakai 1 custom domain, akun pribadi dengan email .ac.id bisa mengaktifkan profil kampus (1 database 256 MB), dan pilot Valkey terkelola dibuka untuk workspace pilot.
publishedAt: 2026-12-14T10:00:00+07:00
lang: id
---

Mulai hari ini, **Pemberitahuan Privasi** versi `privasi-v4` resmi berlaku dan
fitur-fitur barunya aktif di Sakala hosted:

- **Custom domain untuk proyek (1 per workspace).** Kamu bisa menambahkan
  domain atau subdomain milikmu dari **Pengaturan -> Domain**, membuktikan
  kepemilikan lewat record TXT `_sakala.<domain>`, lalu mengarahkan CNAME ke
  `edge.sakala.app`. Sertifikat Let's Encrypt diurus otomatis, dan resolver DNS
  rekursif lokal berjalan di server kontrol untuk memeriksa domainmu tanpa
  melewati resolver DNS publik. Panduannya ada di [Custom Domain](/docs/custom-domain).
- **Verifikasi email kampus (`.ac.id`).** Akun dengan email terverifikasi bisa
  membuktikan alamat kampus `.ac.id` lewat kode 6 digit di Console untuk
  memasang profil batas **Kampus terverifikasi** (1 database PostgreSQL 256 MB)
  pada workspace pribadi, dengan batas awal 20 akun aktif.
- **Pilot terbatas Valkey terkelola.** Penyimpanan key-value kompatibel Redis
  untuk antrean dan cache kini aktif untuk workspace pilot
  (`GMEDIA - PT Media Sarana Data`, 1 store 64 MB) dengan backup terenkripsi
  malam hari, sementara kuota bawaan semua workspace tetap 0. Lihat
  [Valkey Terkelola](/docs/valkey-terkelola).
- **Komponen platform baru.** Rilis ini membawa API `v0.15.0`, Console
  `v0.16.0`, serta Agent & Edge `v0.23.0` (termasuk perbaikan `dns_error` agar
  gangguan resolver sementara tidak mengurangi batas waktu 24/72 jam domain).
