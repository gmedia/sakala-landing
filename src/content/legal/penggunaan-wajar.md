---
version: penggunaan-wajar-v2
# PLACEHOLDER: tanggalnya belum diputuskan. Diumumkan bersama privasi-v7. Ganti
# juga setiap [TANGGAL BERLAKU] di bawah dan di entri changelog.
effectiveDate: 2099-01-01
---

Sakala adalah layanan gratis untuk belajar dan membawa project kecil sampai punya URL publik. Jangan memakainya untuk merugikan orang lain atau menghabiskan kapasitas bersama. Kalau kamu melanggar, proyekmu bisa ditangguhkan. Kebijakan ini adalah bagian dari [Syarat Layanan](/syarat).

Versi ini berlaku mulai [TANGGAL BERLAKU]. Formulir laporan dan banding di Console juga baru tersedia mulai tanggal itu. Sebelumnya, yang berlaku adalah [`penggunaan-wajar-v1`](#riwayat-versi), dan laporan serta banding dikirim ke [`abuse@sakala.dev`](mailto:abuse@sakala.dev).

Melihat sesuatu yang berbahaya di `*.sakala.app`? Kirim email ke [`abuse@sakala.dev`](mailto:abuse@sakala.dev), atau isi formulir di `sakala.dev/lapor`.

## Yang dilarang

Kamu tidak boleh memakai Sakala untuk:

- **Phishing dan pencurian kredensial:** halaman yang meniru layanan lain atau memancing orang memasukkan kata sandi, kode OTP, atau data kartu.
- **Malware:** menyebarkan malware, menjalankan server command-and-control, atau memasang unduhan otomatis yang berbahaya.
- **Mining dan penjualan ulang compute:** menambang cryptocurrency, atau menjual kapasitas Sakala ke pihak lain.
- **Spam:** mengirim email atau pesan massal yang tidak diminta, atau menjalankan open relay.
- **Serangan:** menyerang atau membanjiri sistem lain tanpa izin pemiliknya, termasuk DDoS.
- **Pemindaian dari Sakala:** memindai port atau alamat, juga kalau targetnya sistem milikmu sendiri atau kamu sudah punya izin. Lakukan dari komputermu sendiri.
- **Proxy untuk lalu lintas orang lain:** menjalankan proxy, VPN, relay atau exit Tor, atau tunnel publik yang meneruskan lalu lintas orang lain.
- **Menyerang Sakala atau pengguna lain:** mencoba keluar dari container, mengakses proyek orang lain, atau mengganggu runtime node.
- **Konten yang melanggar hukum Indonesia:** termasuk konten eksploitasi seksual anak, yang kami tangani tanpa toleransi.
- **Data orang lain tanpa hak:** menyebarkan data pribadi hasil curian atau kebocoran.
- **Melanggar hak orang lain:** menyebarkan konten bajakan, atau mengaku sebagai orang atau organisasi lain.
- **Mengakali batas pilot:** membuat banyak akun untuk melewati kuota.

Yang tetap boleh: reverse proxy di depan aplikasimu sendiri, dan koneksi biasa ke API, database, atau layanan lain yang dipakai aplikasimu.

Belajar keamanan juga boleh, selama targetnya aplikasimu sendiri atau sistem yang kamu punya izin tertulis untuk mengujinya, dan pemindaiannya tidak dijalankan dari Sakala. Kalau menemukan celah di Sakala, laporkan dengan cara yang tertulis di bawah, dan jangan mencobanya pada data pengguna lain.

## Cara kami menemukan pelanggaran

Sumbernya laporan dari pengguna, vendor keamanan, atau registrar, peringatan browser dan filter email tentang alamat `sakala.app`, dan sinyal penggunaan seperti kegagalan deployment berulang.

Jumlah koneksi keluar dari setiap container punya batas. Saat versi ini mulai berlaku, koneksi yang melewatinya hanya dicatat. Nanti kami bisa mulai menolaknya. Koneksi keluar yang tidak wajar atau pemakaian CPU tinggi yang berlangsung lama bisa membuat kami memeriksa proyekmu.

Saat versi ini mulai berlaku, setiap penangguhan diputuskan oleh maintainer. Nanti kami bisa menyalakan penangguhan otomatis untuk pemindaian atau serangan yang jelas. Kalau proyekmu ditangguhkan otomatis, kamu tetap mendapat alasannya dan bisa mengajukan banding.

Deteksi kami masih terbatas, jadi laporan darimu penting. Admin juga bisa membaca log dan konfigurasi proyek untuk memeriksa laporan.

## Yang terjadi setelah ada laporan

Waktu di tabel ini adalah target kami, bukan jaminan. Sakala dikelola tim kecil.

| Langkah | Yang kami lakukan                                                                                    | Target                      |
| ------- | ---------------------------------------------------------------------------------------------------- | --------------------------- |
| 1       | Mencatat laporan. Laporan lewat formulir langsung mendapat nomor, dan laporan lewat email kami balas | 24 jam                      |
| 2       | Memeriksa kontennya, dan melihat apakah ada proyek lain dari akun yang sama                          | 24 jam setelah langkah 1    |
| 3       | Kalau jelas phishing, malware, atau serangan aktif: menangguhkan proyek dan menghentikan alamatnya   | 24 jam sejak laporan        |
| 4       | Sistem memberi tahu pemilik proyek alasannya dan cara banding, lewat email dan notifikasi di Console | Saat penangguhan            |
| 5       | Kalau pelanggarannya berulang atau disengaja: menangguhkan semua proyeknya dan menutup akunnya       | Sesuai keputusan maintainer |
| 6       | Kalau ada banding: meninjau, lalu membuka penangguhan atau menguatkan keputusan                      | 5 hari kerja sejak banding  |

Kami bertindak berdasarkan bukti, bukan banyaknya keluhan. Mahasiswa yang tanpa sengaja men-deploy sesuatu yang berbahaya kami perlakukan berbeda dari orang yang mendaftar untuk menyalahgunakan layanan.

## Apa arti penangguhan

Penangguhan memutus trafik ke aplikasi dan menghentikan container-nya. Datanya tidak dihapus, dan proyeknya tetap terlihat di Console dengan status ditangguhkan, tetapi tidak bisa di-deploy.

Penghapusan data mengikuti [Pemberitahuan Privasi](/privasi). Kami bisa menyimpan bukti pelanggaran untuk menangani kasusnya, dan bisa menyerahkan data kalau hukum mewajibkannya.

Alasan penangguhan dikirim persis seperti yang ditulis admin, dan notifikasinya tetap terkirim walaupun kamu mematikan kategori notifikasi itu.

Kalau penangguhan dibuka, kamu mendapat notifikasi di Console. Aplikasinya tidak jalan sendiri, jadi kamu perlu men-deploy ulang.

Belum ada fitur penangguhan untuk akun. Yang bisa kami tangguhkan sekaligus adalah semua proyek di workspace yang kamu miliki, termasuk workspace tim yang juga punya pemilik lain. Akunnya kami tutup secara manual.

Selain menangguhkan proyek, kami bisa menonaktifkan custom domain, atau mengunci bucket dan Valkey yang dipakai untuk melanggar.

## Mengajukan banding

Kalau menurutmu penangguhan proyekmu keliru, buka halaman proyek itu di Console dan ajukan banding dari sana. Jelaskan apa yang terjadi, atau apa yang sudah kamu perbaiki, paling panjang 2.000 karakter.

- Pemilik dan anggota workspace bisa mengajukan banding. Pengamat tidak bisa.
- Satu penangguhan hanya bisa punya satu banding yang sedang ditinjau. Kalau ditolak, kamu boleh mengajukan lagi.
- Yang meninjau adalah maintainer. Kalau memungkinkan, bukan orang yang mengambil keputusan awal.
- Jawabannya dikirim lewat notifikasi di Console dan email, dan keduanya tidak bisa dimatikan. Kalau penangguhannya langsung dibuka tanpa jawaban tertulis, kamu mendapat notifikasi di Console. Proyekmu tetap ditangguhkan selama banding ditinjau.
- Kalau bandingmu diterima, penangguhannya dibuka dan kamu perlu men-deploy ulang.

Banding di Console hanya untuk penangguhan proyek. Kalau kamu tidak bisa membukanya, atau keberatanmu soal custom domain, bucket, Valkey, atau akun, kirim email ke [`abuse@sakala.dev`](mailto:abuse@sakala.dev) dari email akunmu. Sebutkan nama proyek dan alamatnya, lalu jelaskan alasanmu. Lewat email, kamu tidak perlu menyetujui versi baru kebijakan ini lebih dulu.

Syarat Layanan versi `syarat-v1` masih menyebut bahwa banding hanya lewat email dan proyek ditangguhkan satu per satu. Untuk dua hal itu, yang berlaku adalah kebijakan ini.

## Cara melapor

Isi formulir di `sakala.dev/lapor`. Kamu tidak perlu punya akun, dan nama serta email boleh dikosongkan. Kalau formulirnya tidak bisa kamu pakai, atau kamu ingin mengirim tangkapan layar, kirim email ke [`abuse@sakala.dev`](mailto:abuse@sakala.dev).

Laporan yang membantu berisi:

- alamat lengkap yang bermasalah, misalnya `contoh.sakala.app/login`;
- apa yang kamu lihat dan kapan;
- bukti pendukung, misalnya tangkapan layar atau header email;
- alamat emailmu, kalau kamu ingin mendapat nomor laporan dan bersedia kami tanyai.

Kami tidak memberikan identitas pelapor kepada pemilik proyek, kecuali hukum mewajibkannya. Data yang kami simpan dari laporan dan banding dijelaskan di [Pemberitahuan Privasi](/privasi).

Untuk celah keamanan pada Sakala sendiri, jangan membuka issue publik. Laporkan secara privat lewat fitur private vulnerability reporting di repository GitHub yang terkait.

Kami tidak menjelaskan rincian deteksi kami, supaya tidak dipakai untuk menghindarinya.

## Riwayat versi

- `penggunaan-wajar-v2`, berlaku mulai [TANGGAL BERLAKU]. Menambahkan larangan menjalankan proxy, VPN, relay Tor, atau tunnel publik untuk lalu lintas orang lain. Memperjelas bahwa pemindaian port atau alamat dari Sakala tidak boleh, juga ke sistem milikmu. Menjelaskan batas koneksi keluar dan kemungkinan penangguhan otomatis. Menambahkan formulir laporan dan banding lewat Console. Menyebut bahwa semua proyek di workspace yang kamu miliki bisa ditangguhkan sekaligus. Sampai sehari sebelum tanggal itu, yang berlaku adalah `penggunaan-wajar-v1`.
- `penggunaan-wajar-v1`, berlaku 7 November 2026 sampai [SEHARI SEBELUM TANGGAL BERLAKU]. [Teks terakhirnya](https://github.com/gmedia/sakala-landing/blob/5b20c46b1d590ccf292aff87492d696f363aa21b/src/content/legal/penggunaan-wajar.md) tetap bisa dibaca di repository situs ini.
