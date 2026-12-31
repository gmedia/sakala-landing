---
title: Log dan Uptime
description: Mencari log runtime aplikasimu sampai 7 hari ke belakang, dan mendapat kabar saat aplikasimu berhenti menjawab.
track: panduan
section: Panduan deploy
order: 4.9
---

# Log dan Uptime

Log runtime adalah semua yang ditulis aplikasimu ke stdout dan stderr selama berjalan, setelah deploy selesai. Di tab **Log**, kamu bisa mencarinya di semua deployment proyek sampai 7 hari ke belakang. Pemeriksaan uptime membuka halaman utama aplikasimu setiap menit dan memberi tahu lewat lonceng dan email kalau aplikasinya berhenti menjawab.

> **Aktif di `sakala.dev` sejak 29 Desember 2026.** Data yang disimpan kedua fitur ini dijelaskan di [Pemberitahuan Privasi](/privasi). Kalau proyekmu terakhir di-deploy sebelum tanggal itu, [deploy ulang sekali](#deploy-ulang-proyek-dari-sebelum-29-desember-2026). Di Sakala yang kamu jalankan sendiri (self-host), keduanya mati sampai pengelolanya menyalakan.

## Mencari log runtime

1. Buka proyek, lalu tab **Log**, di sebelah **Metrik**.
2. Ketik teks di **Cari di log runtime**, misalnya `ECONNREFUSED`, lalu tekan **Cari**. Kosongkan kolomnya untuk melihat semua baris.
3. Pilih **Rentang**: **1 jam**, **24 jam** (bawaan), atau **7 hari**.
4. Kalau perlu, persempit dengan **Stream** dan **Proses**.

| Filter  | Pilihan                                      | Keterangan                                                                                                                        |
| ------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Rentang | 1 jam, 24 jam, 7 hari                        | Dihitung mundur dari sekarang.                                                                                                    |
| Stream  | Semua stream, `stdout`, `stderr`, `system`   | Error biasanya ada di `stderr`. `system` berisi catatan dari Sakala, misalnya pemberitahuan [batas harian](#batas-4-mb-per-hari). |
| Proses  | Semua proses, `web`, atau nama setiap worker | Hanya muncul kalau proyekmu punya [worker](/docs/worker-dan-jadwal). `web` adalah proses utama yang menerima pengunjung.          |

Pencarian tidak membedakan huruf besar dan kecil, dan teksnya dicari apa adanya, termasuk tanda seperti `%` dan `_`. Panjang teks paling banyak 200 karakter.

Baris terbaru tampil paling atas, dikelompokkan per hari. Jam di setiap baris membuka baris itu di log deployment asalnya, supaya kamu bisa membaca baris di sekitarnya. **Muat lebih lama** menambah baris yang lebih tua dalam rentang yang sama, sampai 2.000 baris. Kalau masih kurang, persempit pencariannya.

Kata pencarian dan filternya tersimpan di alamat halaman, jadi kamu bisa membagikan tautannya ke anggota workspace lain.

Kalau pencarian berjalan terlalu lama, misalnya kata yang sangat umum di rentang 7 hari, Console menampilkan **Pencarian terlalu luas** beserta tombol untuk mempersempit rentangnya. Setiap akun bisa mencari 30 kali per menit.

## Berapa lama log disimpan

Setiap baris log runtime disimpan 7 hari sejak baris itu ditulis, lalu dihapus oleh pembersihan yang berjalan sekali sehari. Aturan ini sama untuk deployment yang masih melayani maupun yang sudah diganti, jadi aplikasi yang berjalan berminggu-minggu tetap punya log 7 hari terakhir.

Log build dan [perintah rilis](/docs/perintah-rilis) tetap mengikuti aturan lama: disimpan sampai 7 hari setelah deployment-nya selesai.

Log tidak ikut dicadangkan. Kalau server Sakala dipulihkan dari backup, log yang ada sebelumnya tidak kembali.

## Batas 4 MB per hari

Setiap proyek boleh menyimpan 4 MB log runtime per hari, untuk web dan semua worker-nya bersama-sama. Setiap baris dihitung bersama awalan `[runtime] ` yang ditambahkan Sakala, jadi untuk baris sepanjang 160 karakter, batas itu cukup untuk sekitar 24.000 baris. Harinya dihitung dalam UTC, jadi batasnya kembali penuh setiap pukul 07.00 WIB.

Saat batas tercapai:

- baris berikutnya tidak disimpan sampai pukul 07.00 WIB, dan tidak bisa diambil kembali;
- Sakala menulis satu baris di stream `system`: "[sakala] Log runtime proyek ini mencapai batas 4 MB hari ini. Baris berikutnya tidak disimpan sampai 07.00 WIB.";
- aplikasimu tetap berjalan seperti biasa, hanya log-nya yang tidak disimpan.

Tab **Log** memberi tanda sejak pemakaian hari ini mencapai 80% dari batas, dan saat batas tercapai menyebut berapa baris yang tidak disimpan.

Log build dan perintah rilis tidak dihitung dalam batas ini.

Kalau log-mu sering penuh, kurangi yang ditulis aplikasimu. Misalnya, matikan log level `debug` di production, atau jangan mencatat setiap request yang berhasil.

### Deploy ulang proyek dari sebelum 29 Desember 2026

Pencarian log runtime menyala di `sakala.dev` pada 29 Desember 2026 pukul 08.00 WIB. Container yang di-deploy sebelum itu masih memakai aturan lama: log runtime-nya berbagi batas 10 MB dengan log build deployment itu, dan berhenti terkirim begitu batas itu habis. Tekan **Redeploy** sekali untuk setiap proyek yang belum di-deploy lagi sejak saat itu. Redeploy biasanya [tanpa build](/docs/variabel-dan-secret#redeploy-tanpa-build), jadi cepat. Restart saja tidak cukup, karena container-nya tetap memakai pengaturan deployment lama.

## Siapa yang bisa mencari

Semua anggota workspace pemilik proyek bisa mencari log runtime: pemilik, anggota, dan pengamat. Admin Sakala juga bisa membaca log semua proyek untuk menangani insiden atau abuse.

Jangan mencetak secret ke log. Penyaringan secret di log tidak sempurna, dan apa pun yang lolos bisa dibaca semua orang di atas selama 7 hari.

## Pemeriksaan uptime

Selama aplikasimu berjalan, Sakala membuka `GET /` aplikasimu setiap 60 detik. Permintaan itu dikirim dari dalam server yang menjalankan aplikasimu, tidak lewat internet, dengan User-Agent `sakala-uptime`. Jawaban dengan status di bawah 500 dihitung menjawab, termasuk `404`, `401`, atau redirect. Aturan ini sama dengan pemeriksaan saat deploy.

Jawaban dihitung gagal kalau:

| Alasan                       | Artinya                                      |
| ---------------------------- | -------------------------------------------- |
| Error 5xx, misalnya `503`    | Aplikasi menjawab dengan status 500 ke atas  |
| Tidak menerima koneksi       | Tidak ada yang mendengarkan di port aplikasi |
| Tidak menjawab dalam 5 detik | Koneksi diterima, tetapi tidak ada jawaban   |
| Container tidak ditemukan    | Container aplikasinya tidak ada              |

Kalau proyekmu punya beberapa replika, aplikasinya dihitung menjawab selama satu replika menjawab.

Yang tidak diperiksa:

- proyek yang tidur, berhenti, sedang di-deploy, atau ditangguhkan;
- worker, karena worker tidak punya alamat;
- situs statis yang disajikan langsung sebagai file, tanpa container. Tab **Log**-nya juga kosong, karena tidak ada proses yang menulis log;
- halaman selain halaman utama. Alamat yang diperiksa selalu `/` dan belum bisa diganti;
- container yang baru menyala kurang dari 30 detik, supaya aplikasi punya waktu untuk siap.

Pemeriksaan ini tidak dihitung sebagai kunjungan, jadi proyekmu tetap bisa [tidur](/docs/batas-pilot#proyek-tidur-setelah-30-menit-tanpa-pengunjung) saat tidak ada pengunjung, dan proyek yang tidur tidak dibangunkan.

Hasilnya ada di tab **Metrik**, di kartu **Uptime**: status saat ini (**Menjawab**, **Tidak menjawab**, **Menunggu pemeriksaan**, atau **Tidak dipantau** beserta alasannya), kapan terakhir diperiksa, total gangguan, dan daftar gangguan 7 hari terakhir. Selama aplikasimu menjawab, waktu pemeriksaan terakhir diperbarui paling sering setiap 5 menit, walaupun pemeriksaannya tetap setiap 60 detik. Semua anggota workspace bisa melihat kartu ini.

### Kapan kabarnya datang

- **Tidak menjawab:** setelah 3 pemeriksaan gagal berturut-turut, sekitar 3 menit setelah aplikasimu berhenti menjawab. Email-nya menyebut sejak kapan dan alasannya, lalu menautkan ke log runtime di sekitar waktu itu.
- **Menjawab lagi:** setelah 2 pemeriksaan berhasil berturut-turut. Email ini hanya dikirim kalau email "tidak menjawab" untuk gangguan yang sama sudah terkirim. Kalau pemeriksaannya berhenti lebih dari 5 menit, misalnya karena proyeknya kamu hentikan, gangguannya ditutup tanpa kabar ini.
- **Digabung:** untuk setiap penerima dan proyek, email sejenis dikirim paling banyak sekali per 30 menit. Gangguan lain dalam jendela itu tidak dikirim tersendiri, tetapi dihitung dan disebut di email berikutnya. Lonceng tetap mendapat setiap kabar.
- **Saat aplikasi crash:** selama Sakala mencatat aplikasimu berhenti sendiri (crash), hasil pemeriksaannya tidak dihitung, jadi kabarnya hanya email bahwa aplikasimu berhenti sendiri. Kamu tetap bisa mendapat kedua email untuk satu rangkaian masalah: kalau aplikasimu berhenti menjawab dulu lalu mati, email "tidak menjawab" datang lebih dulu, dan kalau setelah crash aplikasinya menyala lagi tetapi tetap tidak menjawab, email "tidak menjawab" menyusul, karena masalahnya sudah berbeda.

Kalau separuh atau lebih aplikasi di satu server gagal pada putaran pemeriksaan yang sama, dengan sedikitnya 4 aplikasi diperiksa, Sakala menganggapnya gangguan di sisi Sakala, bukan di aplikasimu, dan tidak mengirim kabar.

Email dikirim ke pemilik workspace dan ke orang yang men-deploy versi yang sedang berjalan selama ia masih bisa men-deploy proyek itu. Alamat email yang belum terverifikasi dilewati. Kabar di lonceng dikirim ke pemilik dan anggota. Pengamat tidak mendapat keduanya.

### Mematikan email

Buka **Pengaturan**, bagian **Notifikasi**, lalu matikan email di baris **Aplikasi tidak menjawab**. Kabar di lonceng tetap datang, kecuali kamu mematikannya juga. Setiap email uptime juga punya tautan berhenti berlangganan di bagian bawahnya, yang mematikan email jenis ini dengan satu klik.

Pengaturan ini berlaku untuk akunmu sendiri, di semua proyek.

### Baris pemeriksaan di log

Kalau aplikasimu mencatat setiap request, permintaan dari pemeriksaan uptime ikut tercatat, kira-kira satu baris per menit. Baris yang memuat `sakala-uptime` disembunyikan dari pencarian di tab **Log**, supaya tidak menutupi baris lain. Akibatnya, baris yang kebetulan memuat teks `sakala-uptime` juga tidak muncul. Baris itu tetap terlihat di log deployment di tab **Riwayat**, dan tetap dihitung dalam batas 4 MB per hari.

Kalau aplikasimu punya statistik pengunjung sendiri, saring User-Agent `sakala-uptime` supaya pemeriksaan tidak terhitung sebagai pengunjung.

## Langkah berikutnya

Kalau log menunjukkan aplikasimu berhenti karena kesalahan di kode, perbaiki lalu deploy ulang, atau [kembalikan ke versi sebelumnya](/docs/rollback-dan-restart) sambil memperbaiki. Kalau deployment barunya gagal sebelum sempat melayani, baca [Saat Deploy Gagal](/docs/deploy-gagal).
