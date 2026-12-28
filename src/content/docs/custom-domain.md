---
title: Custom Domain
description: Memakai domain milikmu, misalnya www.contoh.com, untuk proyek di Sakala, dengan record TXT dan CNAME di DNS provider dan sertifikat HTTPS otomatis.
track: panduan
section: Panduan deploy
order: 4.3
---

# Custom Domain

Custom domain adalah alamat tambahan untuk proyekmu, misalnya `www.contoh.com`. Alamat bawaan `<slug>.sakala.app` tetap aktif. Kamu menambahkan domain di Console, memasang dua record di DNS provider, lalu Sakala memeriksanya dan menerbitkan sertifikat HTTPS sendiri.

> **Tersedia di `sakala.dev` sejak 14 Desember 2026.** Kuota bawaan setiap workspace adalah 1 custom domain. Admin Sakala bisa memberi workspace tertentu kuota lain lewat profil batas, termasuk 0. Kalau bagian **Domain** tidak muncul di pengaturan proyek, instalasi Sakala yang kamu pakai belum menyalakan fitur ini.

Yang kamu butuhkan: domain yang sudah terdaftar atas namamu atau organisasimu, dan akses untuk mengubah record DNS-nya di DNS provider. DNS provider adalah tempat record domain diatur, biasanya registrar tempat domain dibeli, atau Cloudflare kalau nameserver-nya dipindah ke sana.

## Menambah domain

1. Buka proyek, tab **Pengaturan**, lalu **Domain**.
2. Isi **Nama domain**, misalnya `www.contoh.com`, lalu tekan **Tambah domain**. Boleh menempel URL lengkap; Console membuang `https://` dan path-nya.
3. Domain muncul dengan status **Menunggu DNS**, beserta dua record di bawah **Pasang di DNS provider**. Setiap record punya tombol salin.

Hanya pemilik dan anggota workspace yang bisa menambah, memeriksa, dan menghapus domain. Pengamat hanya bisa melihat.

## Memasang record DNS

Buat kedua record ini di DNS provider, persis seperti yang ditampilkan Console:

| Langkah | Jenis   | Nama                     | Nilai                   | Gunanya                          |
| ------- | ------- | ------------------------ | ----------------------- | -------------------------------- |
| 1       | `TXT`   | `_sakala.www.contoh.com` | `sakala-verify=<token>` | Membuktikan domain ini milikmu   |
| 2       | `CNAME` | `www.contoh.com`         | `edge.sakala.app`       | Mengarahkan pengunjung ke Sakala |

Tokennya acak dan khusus untuk domain yang baru kamu tambahkan. Kalau domain dihapus lalu ditambahkan lagi, tokennya baru, jadi nilai TXT yang lama harus diganti.

Kebanyakan DNS provider meminta nama relatif terhadap domainnya. Console sudah menampilkannya begitu, misalnya `_sakala.www` dan `www` untuk `www.contoh.com`. Kalau provider-mu meminta nama lengkap, tambahkan nama domainmu di belakangnya.

Di Cloudflare, ubah record CNAME menjadi **DNS only** (awan abu-abu). Kalau proxy Cloudflare (awan oranye) menyala, pemeriksaan Sakala melihat alamat Cloudflare, bukan Sakala, dan domainnya tidak bisa aktif.

Sakala tidak pernah meminta record `A` atau `AAAA` berisi alamat IP. Untuk subdomain, record `A` ditolak walaupun alamatnya benar, karena domain seperti itu akan putus saat alamat server Sakala berubah. Nama `edge.sakala.app` tetap sama walaupun servernya pindah atau bertambah.

### Contoh di DomaiNesia dan Hostinger

Langkah di bawah diringkas dari halaman bantuan masing-masing provider per Desember 2026, dengan contoh `www.contoh.com`. Untuk nama lain, salin nama dan nilai dari Console. Nama menu di panel bisa berubah; kalau berbeda, cari bagian untuk mengelola record DNS domainmu.

Langkah ini hanya berlaku kalau domainmu memakai nameserver bawaan provider itu. Kalau nameserver-nya sudah dipindah, misalnya ke Cloudflare, pasang record-nya di tempat nameserver itu.

**DomaiNesia** (panel MyDomaiNesia):

1. Buka **My Domains**, pilih domainmu, lalu pilih **DNS Management** dari menu **Manage**.
2. Di bagian **Add a new DNS record**, isi **Host Name** `_sakala.www`, **Type** `TXT`, dan nilainya `sakala-verify=<token>` dari Console, lalu klik **Save Changes**.
3. Tambahkan record kedua dengan **Host Name** `www`, **Type** `CNAME`, dan nilai `edge.sakala.app`, lalu klik **Save Changes**.

Kolom nilai bisa bernama **Value** atau **Address**. Panduan DomaiNesia meminta titik di akhir target CNAME, jadi isi nilainya `edge.sakala.app.`.

**Hostinger, termasuk domain Niagahoster** (hPanel):

Situs Niagahoster sekarang dialihkan ke Hostinger, jadi langkah ini mengikuti panduan hPanel Hostinger. Kalau domainmu masih diatur di panel lain, pakai langkah umum di bawah.

1. Buka **Domain**, pilih domainmu dari daftar **Domain saya**, lalu klik **DNS/Nameserver** di bilah sisi.
2. Di form record baru, pilih jenis `TXT`, isi nama `_sakala.www` dan nilainya `sakala-verify=<token>`, lalu klik **Tambah Record**.
3. Ulangi dengan jenis `CNAME`, nama `www`, dan target `edge.sakala.app`, lalu klik **Tambah Record**.

Isi kolom nama tanpa nama domainmu, karena hPanel menambahkannya sendiri. TTL boleh dibiarkan bawaan.

**Provider lain:** buka pengelolaan DNS domainmu, tambahkan record `TXT` dan `CNAME` dengan nama dan nilai dari Console, lalu simpan. Nama menunya berbeda di setiap provider.

## Menunggu aktif

Sakala memeriksa domain yang **Menunggu DNS** setiap menit selama 30 menit pertama, lalu setiap 15 menit. Kamu juga bisa menekan **Periksa sekarang** kapan saja, paling banyak 6 kali per menit untuk satu domain.

Setiap pemeriksaan melihat tiga hal: **TXT kepemilikan**, **CNAME ke Sakala**, dan **CAA sertifikat**. Hasilnya tampil per baris dengan tanda **Lolos** atau **Perbaiki**, dan setiap baris yang gagal menyebut record yang harus diubah. Perubahan DNS bisa butuh beberapa menit sampai beberapa jam untuk terlihat, tergantung provider dan TTL record lama.

Begitu ketiganya lolos bersamaan, statusnya menjadi **Aktif** dan kamu mendapat notifikasi di Console. Sakala lalu meminta sertifikat HTTPS dari Let's Encrypt untuk domain itu. Biasanya ini hanya butuh beberapa saat; kalau browser masih menampilkan peringatan sertifikat tepat setelah domain aktif, tunggu beberapa menit lalu buka lagi. Alamat `http://` dialihkan ke `https://`.

Kalau domain belum lolos dalam 72 jam sejak ditambahkan, statusnya menjadi **Gagal** dan Sakala berhenti memeriksanya sendiri. Waktu ketika Sakala tidak bisa menanyakan DNS-nya tidak ikut dihitung dalam 72 jam itu. Perbaiki record-nya, lalu tekan **Periksa sekarang**.

## Mengecek hasilnya

Buka `https://www.contoh.com` di browser. Aplikasimu menerima header `Host` dengan domainmu, bukan alamat `sakala.app`, sehingga URL dan redirect yang dibuat aplikasi memakai domain itu. Proyek yang sedang tidur juga dibangunkan lewat domainmu, sama seperti lewat alamat bawaan.

Beberapa framework menolak request untuk domain yang tidak ada di daftar host-nya. Console menampilkan petunjuknya di bawah daftar domain, **Aplikasimu menolak domain baru?**:

- Vite (`vite preview`): tambahkan domainnya ke `preview.allowedHosts`.
- Vite (dev server): tambahkan domainnya ke `server.allowedHosts`.
- Django: tambahkan domainnya ke `ALLOWED_HOSTS`.
- Rails: kalau `config.hosts` diisi, tambahkan domainnya ke situ.

Setelah mengubah setting itu, deploy ulang proyeknya. Lihat juga [`runtime_app_host_blocked`](/docs/deploy-gagal#runtime_app_host_blocked).

Laravel tidak menolak domain baru. Kalau tautan yang dibuat di luar request, misalnya di email dari antrean, harus memakai domain baru, isi `APP_URL` dengan domain itu.

## Domain utama tanpa www

Domain utama, atau apex, adalah domain tanpa awalan, misalnya `contoh.com`. Standar DNS tidak mengizinkan CNAME biasa di apex, jadi untuk apex Console menampilkan record kedua sebagai `ALIAS`. Ada tiga kemungkinan, tergantung DNS provider-mu:

- **Cloudflare:** buat CNAME dengan nama `@` ke `edge.sakala.app`. Cloudflare meratakannya otomatis menjadi alamat IP (CNAME flattening).
- **Provider lain yang punya record `ALIAS` atau `ANAME`:** pakai record itu ke `edge.sakala.app`.
- **Provider yang tidak punya keduanya:** tambahkan `www.contoh.com` di Sakala, lalu buat redirect dari `contoh.com` ke `www.contoh.com` lewat fitur redirect atau forwarding di provider. Cek di dokumentasi provider apakah redirect itu juga melayani `https://`.

Jangan mengisi record `A` apex dengan alamat IP yang kamu dapat dari `edge.sakala.app`. Sakala tidak bisa membedakannya dari CNAME flattening, jadi domainnya tetap aktif dengan catatan **Terdeteksi lewat alamat IP**, tetapi akan putus begitu alamat server Sakala berubah.

## HTTPS, HSTS, dan cookie

Sertifikat diterbitkan dan diperpanjang otomatis oleh Let's Encrypt selama domain aktif. Nama domainmu dikirim ke Let's Encrypt dan, seperti semua sertifikat HTTPS publik, tercatat permanen di log Certificate Transparency yang bisa dibaca siapa saja. Rinciannya ada di [Pemberitahuan Privasi](/privasi). Kalau domainmu punya record `CAA`, record itu harus mengizinkan `letsencrypt.org`.

Sakala tidak menambahkan header HSTS di custom domain. HSTS adalah header yang memaksa browser selalu memakai HTTPS untuk sebuah domain. Kalau aplikasimu mengirim HSTS sendiri, header itu diteruskan apa adanya. Hati-hati dengan `includeSubDomains` atau preload di domain utama: keduanya ikut mengikat semua subdomain lain milikmu, termasuk yang tidak berjalan di Sakala, dan preload sulit dibatalkan.

Sakala membuang atribut `Domain` dari setiap cookie yang dikirim aplikasimu, sama seperti di alamat `sakala.app`. Akibatnya cookie hanya dikirim kembali ke nama yang persis sama: cookie dari `www.contoh.com` tidak terkirim ke `contoh.com` atau `api.contoh.com`. Login yang dibagi antar-subdomain lewat cookie belum didukung.

## Kalau record DNS berubah

Domain yang aktif diperiksa ulang setiap 6 jam. Kalau TXT atau CNAME-nya hilang atau diarahkan ke tempat lain, domainnya tidak langsung dimatikan. Yang dihitung hanya pemeriksaan yang mendapat jawaban; pemeriksaan yang gagal karena DNS tidak bisa ditanya tidak memajukan jadwal di bawah:

| Sejak pemeriksaan gagal pertama | Yang terjadi                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------- |
| Langsung                        | Status **DNS bermasalah**, dengan waktu domain akan dinonaktifkan. Situs tetap melayani.          |
| 24 jam                          | Notifikasi dan email bahwa domain akan dinonaktifkan.                                             |
| 72 jam                          | Status **Nonaktif**, domain berhenti melayani, notifikasi dan email.                              |
| Sampai 30 hari setelah nonaktif | Sakala memeriksanya sekali sehari. Begitu DNS benar lagi, domain aktif lagi sendiri dengan email. |

Satu pemeriksaan yang lolos menghapus hitungan waktunya. Setelah 30 hari, pemeriksaan otomatis berhenti, tetapi **Periksa sekarang** tetap bisa dipakai. Sakala tidak pernah menghapus domainmu sendiri. Jadi biarkan kedua record tetap terpasang selama domainnya dipakai.

Email dikirim ke pemilik workspace dan orang yang menambahkan domain, kalau email untuk **Masalah proyek** menyala di pengaturan notifikasinya. Notifikasi di Console sampai ke pemilik dan anggota workspace.

## Kalau kamu mengandalkan mesin pencari

Pakai custom domain untuk situs yang pengunjungnya datang dari Google atau mesin pencari lain, misalnya toko, blog, atau profil usaha. Alamat itu milikmu: kalau suatu saat situsmu pindah hosting, tautan dan hasil pencarian yang sudah ada tetap menuju alamat yang sama. Alamat `sakala.app` boleh diindeks, tetapi tidak bisa kamu bawa pindah.

Memakai custom domain tidak menjamin situsmu muncul atau naik peringkat. Keputusan itu sepenuhnya di mesin pencari.

Setelah domainnya aktif, situsmu bisa dibuka lewat dua alamat dengan isi yang sama. Beri tahu mesin pencari mana yang utama dengan [`rel="canonical"`](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) di `<head>` setiap halaman, diisi alamat lengkap halaman itu di domainmu:

```html
<link rel="canonical" href="https://www.contoh.com/tentang" />
```

### Menyembunyikan situs

Kalau situsmu belum siap dicari orang, buka **Pengaturan**, **Umum**, nyalakan **Sembunyikan dari mesin pencari**, lalu tekan **Simpan perubahan**. Sakala lalu mengirim `X-Robots-Tag: noindex` di alamat `sakala.app` dan semua custom domain proyek itu, tanpa deploy ulang. Proyek di ruang kelas tersembunyi sejak dibuat, dan pesertanya bisa mematikan pilihan ini. Kalau pilihannya tidak ada, server tempat proyekmu berjalan belum mendukungnya.

- Mesin pencari baru tahu saat mengunjungi situsmu lagi, dan itu bisa berbulan-bulan.
- Jangan memblokir halaman yang sama di `robots.txt`. Mesin pencari yang diblokir tidak pernah membaca permintaan ini.
- Ini bukan pengaman. Siapa pun yang tahu alamatnya tetap bisa membuka situsmu.

## Menghapus domain

Tekan **Hapus** di domain itu, lalu **Hapus domain**. Domain berhenti melayani dalam sekitar 10 detik, dan alamat bawaan tetap aktif. Setelah itu, hapus juga kedua record-nya di DNS provider.

Menghapus proyek ikut menghapus semua domainnya, dan memulihkan proyek tidak memulihkan domainnya. Untuk memindahkan domain ke proyek lain, hapus dulu dari proyek lama, lalu tambahkan di proyek baru dan pasang TXT dengan token barunya.

## Pemecahan masalah

| Yang tampil di Console                                 | Artinya dan yang perlu dilakukan                                                                                                                                                                                               |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Record TXT belum ditemukan                             | TXT `_sakala.<domain>` belum ada atau belum terlihat. Cek namanya, lalu tunggu beberapa menit.                                                                                                                                 |
| Record TXT ada, tetapi nilainya bukan token domain ini | Nilai TXT berasal dari klaim lama. Salin ulang nilainya dari Console.                                                                                                                                                          |
| Subdomain memakai record A atau AAAA                   | Hapus record `A` atau `AAAA` itu, lalu buat CNAME ke `edge.sakala.app`.                                                                                                                                                        |
| Domain belum mengarah ke Sakala                        | CNAME belum ada, mengarah ke tempat lain, atau proxy Cloudflare menyala. Perbaiki CNAME, dan pilih DNS only di Cloudflare.                                                                                                     |
| Masih punya alamat lain                                | Apex sudah mengarah ke Sakala, tetapi masih ada record `A` atau `AAAA` lain, misalnya dari hosting lama. Hapus record itu.                                                                                                     |
| Belum punya record yang mengarah ke mana pun           | Belum ada CNAME, `ALIAS`, atau alamat sama sekali untuk nama itu.                                                                                                                                                              |
| Record CAA tidak mengizinkan Let's Encrypt             | Tambahkan record `CAA` dengan nilai `0 issue "letsencrypt.org"`, atau hapus record CAA yang membatasi.                                                                                                                         |
| Server DNS tidak menjawab                              | Nameserver domain atau resolver Sakala timeout atau error. Biasanya sementara dan diperiksa lagi otomatis, dan tidak dihitung menuju **Gagal** atau **Nonaktif**. Kalau terus terjadi, cek pengaturan nameserver di registrar. |
| Sudah aktif di proyek lain                             | Satu domain hanya bisa aktif di satu proyek. Hapus dulu dari proyek lain itu.                                                                                                                                                  |
| **Menunggu server**                                    | DNS sudah benar, tetapi server yang menjalankan proyekmu belum mendukung custom domain, jadi pengunjung masih melihat 404. Tidak perlu mengubah DNS; laporkan ke admin Sakala kalau statusnya tidak berubah.                   |
| **Dipakai proyek lain**                                | Domain ini nonaktif di proyekmu, lalu proyek lain memverifikasinya dengan TXT miliknya. Domain ini tidak bisa aktif lagi di sini; hapus dari daftar.                                                                           |
| **Dinonaktifkan admin**                                | Admin Sakala menonaktifkan domain ini, dengan alasan yang tertulis di Console dan dikirim ke pemilik. Domain tidak aktif lagi sendiri sampai admin membukanya.                                                                 |
| Kuota custom domain habis                              | Domain yang menunggu, gagal, dan nonaktif ikut dihitung. Hapus yang tidak dipakai.                                                                                                                                             |
| Workspace ini belum punya kuota custom domain          | Profil batas workspace-mu memberi kuota 0. Minta ke admin Sakala.                                                                                                                                                              |

Wildcard seperti `*.contoh.com`, alamat IP, dan domain di bawah `sakala.app` atau `sakala.dev` tidak bisa ditambahkan. Akhiran domain publik seperti `my.id` atau `ac.id` juga tidak; pakai domain yang kamu daftarkan di bawahnya, misalnya `nama.my.id`.
