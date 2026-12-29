---
version: syarat-v2
# PLACEHOLDER: tanggalnya belum diputuskan. Berlaku bersama penggunaan-wajar-v2
# dan privasi-v7. Ganti juga setiap [TANGGAL BERLAKU] di bawah dan di entri changelog.
effectiveDate: 2099-01-01
---

Dengan menyetujui syarat ini saat mendaftar, atau saat pertama kali masuk lewat GitHub atau Google, kamu boleh memakai layanan Sakala di `sakala.dev`, `app.sakala.dev`, `api.sakala.dev`, dan `*.sakala.app` (termasuk alamat bucket, `s3.sakala.app`), serta lewat custom domain yang kamu pasang. Sakala masih tahap pilot, gratis, dan belum siap menjadi tempat aplikasi yang penting. Syarat ini ditulis supaya kamu tahu persis apa yang bisa dan tidak bisa kamu harapkan.

Pemrosesan data pribadimu dijelaskan terpisah di [Pemberitahuan Privasi](/privasi), yang bukan bagian dari persetujuan ini.

Versi ini berlaku mulai [TANGGAL BERLAKU]. Sebelumnya, yang berlaku adalah [`syarat-v1`](#15-riwayat-versi).

## 1. Siapa pengelolanya

Layanan ini dikelola oleh Sakala Maintainers, yaitu pengelola proyek open-source Sakala. Sakala Maintainers belum punya badan hukum tersendiri.

Infrastrukturnya didukung GMEDIA - PT Media Sarana Data sebagai founding sponsor. Syarat ini tidak menyebut GMEDIA sebagai pihak dalam perjanjian, karena GMEDIA belum menyepakati peran itu.

Pihak pengelola bisa berubah, misalnya kalau badan hukum dibentuk. Kalau itu terjadi, kami memberi tahu kamu lewat email akun dan di situs ini sebelum perubahannya berlaku.

## 2. Siapa yang boleh memakai

Kalau kamu belum berusia 18 tahun, kamu harus mendapat persetujuan orang tua atau wali sebelum mendaftar. Saat menyetujui syarat ini, kamu menyatakan sudah berusia 18 tahun atau sudah mendapat persetujuan itu. Akun yang ternyata tidak memenuhi syarat ini bisa kami tutup.

Kamu bertanggung jawab atas keamanan akunmu dan atas semua yang terjadi lewat akun itu. Berikan nama dan email yang benar. Kalau akunmu dibobol, segera kabari [`info@sakala.dev`](mailto:info@sakala.dev).

## 3. Apa yang kamu dapat

Sakala mengambil source code dari repository GitHub-mu, membangunnya, menjalankannya sebagai aplikasi web atau menyajikannya sebagai situs statis, dan memberinya alamat `<slug>.sakala.app`.

Batas pilot saat ini, untuk workspace pribadi tanpa profil batas khusus:

| Batas                            | Nilai                                                          |
| -------------------------------- | -------------------------------------------------------------- |
| Proyek per workspace             | 3                                                              |
| Container berjalan per workspace | 3                                                              |
| Deployment aktif per workspace   | 2                                                              |
| Deployment aktif per proyek      | 1                                                              |
| Build per workspace              | 20 per jam, dihitung 60 menit ke belakang                      |
| Memori per container             | 256 MB, maksimal 512 MB                                        |
| CPU per container                | 0,5 core, maksimal 1 core                                      |
| Jumlah proses per container      | 128, maksimal 256                                              |
| Waktu build                      | 10 menit                                                       |
| Waktu start sampai sehat         | 2 menit                                                        |
| Waktu total satu perintah        | 15 menit                                                       |
| Log build yang tersimpan         | 7 hari setelah deployment selesai, maksimal 10 MB per perintah |
| Log runtime yang tersimpan       | 7 hari sejak ditulis, maksimal 4 MB per proyek per hari        |

Workspace tim, dan workspace yang diberi profil batas oleh admin, bisa punya batas yang berbeda. Rincian semua batas ada di [Batas Pilot](/docs/batas-pilot). Perubahan batas kami umumkan sebelum berlaku.

Proyek yang tidak dikunjungi selama 30 menit ditidurkan, lalu dinyalakan lagi saat alamatnya dibuka atau saat kamu membangunkannya dari Console. Selama tidur, aplikasi dan worker-nya tidak berjalan, sedangkan jadwal tetap jalan. Proyek belum bisa dibangunkan selama batas container workspace-mu penuh. Situs statis yang disajikan langsung sebagai file tidak ditidurkan. Profil batas bisa mengatur waktu tidur yang lain.

Container tidak punya penyimpanan tetap. Berkas yang ditulis di dalam container, termasuk SQLite dan hasil upload, hilang setiap kali container berhenti: saat proyek tidur, di-restart, atau crash, dan setiap kali ada deploy baru. Cara menyimpannya dengan aman ada di [Penyimpanan File](/docs/penyimpanan-file).

Kamu juga bisa memasang custom domain, menjalankan worker, dan membuat jadwal, dalam batas kuota workspace-mu. Database PostgreSQL, bucket, dan Valkey terkelola masih pilot terbatas: kuota bawaannya 0, jadi hanya bisa dipakai workspace yang mendapat kuota lewat profil batas. Kuota setiap fitur ada di [Batas Pilot](/docs/batas-pilot).

## 4. Tahap pilot: tidak ada jaminan

Layanan ini disediakan apa adanya. Kami tidak menjanjikan uptime, SLA, pemulihan data, atau kecepatan penanganan gangguan. Basis data Sakala, avatar yang diunggah, database terkelola, bucket terkelola, dan Valkey terkelola mode persisten dicadangkan setiap hari untuk memulihkan layanan, tetapi itu bukan jaminan datamu bisa dipulihkan. Berkas di dalam container, log, dan Valkey mode cache tidak ikut dicadangkan.

Hal berikut bisa terjadi, kadang tanpa pemberitahuan: layanan berhenti, proyek perlu di-deploy ulang, log terhapus lebih cepat dari biasanya, atau data hilang karena kerusakan node.

Isolasi antarpengguna belum selesai. Aplikasi pengguna di production sudah berjalan di sandbox gVisor, dan lalu lintas keluar dari container-nya dibatasi: aplikasi bisa menjangkau internet publik, tetapi tidak jaringan privat, port SMTP 25, atau port lain di server Sakala selain 80 dan 443, kecuali untuk layanan terkelola yang kamu pasang. Jumlah koneksi keluarnya juga punya batas, seperti dijelaskan di [Kebijakan Penggunaan Wajar](/penggunaan-wajar). Tetapi build belum punya jalur isolasi tersendiri. Jadi jangan menjalankan aplikasi yang menyimpan data sensitif atau yang kegagalannya bisa merugikan orang lain.

Sejak 18 November 2026, aplikasi pengguna berjalan di domain terpisah, `*.sakala.app`, menggantikan `*.run.sakala.dev`. Kalau alamat ini berubah lagi, kami akan mengumumkannya lebih dulu.

## 5. Kode dan datamu tetap milikmu

Kami tidak mengambil hak milik atas kode dan datamu. Kamu memberi kami izin terbatas untuk mengambil source code, membangun image, menjalankan container, menyimpan konfigurasi dan log, serta menampilkannya kepadamu dan anggota lain di workspace-mu. Izin ini hanya untuk menjalankan layanan, dan berakhir saat data itu terhapus, termasuk dari backup, yang menyimpan salinannya sekitar 14 hari lagi.

Kamu menjamin bahwa kamu berhak memakai kode dan konten yang kamu deploy.

Admin Sakala secara teknis bisa membaca log dan nilai secret proyekmu, serta password database, secret key bucket, dan password Valkey terkelola, dan bisa memakainya untuk menangani insiden atau abuse.

## 6. Tanggung jawabmu atas aplikasimu

Aplikasi yang kamu deploy adalah tanggung jawabmu. Itu termasuk:

- isi dan perilakunya, serta kepatuhannya pada hukum;
- data pengguna aplikasimu, termasuk memberi tahu mereka apa yang kamu kumpulkan;
- backup dan migration basis data eksternal yang kamu pakai;
- menjaga secret supaya tidak tercetak ke log.

URL proyekmu publik, jadi siapa saja bisa membuka aplikasinya. Kamu tidak memiliki slug atau alamatnya. Beberapa slug dicadangkan, dan slug proyek yang sudah dihapus tidak bisa dipakai lagi.

## 7. Penggunaan yang dilarang

Kamu harus mematuhi [Kebijakan Penggunaan Wajar](/penggunaan-wajar), yang menjadi bagian dari syarat ini. Kebijakan itu menjelaskan apa yang dilarang, bagaimana laporan ditangani, dan cara mengajukan banding.

## 8. Penangguhan

Kami bisa menghentikan atau menangguhkan proyek kalau melanggar syarat ini, membahayakan orang lain, atau membahayakan layanan. Dalam kasus yang jelas, kami bertindak dulu, baru memberi tahu.

Penangguhan memutus trafik ke aplikasi dan menghentikan container-nya, tetapi tidak menghapus data. Selama ditangguhkan, proyek tidak bisa di-deploy.

Saat proyekmu ditangguhkan, kamu menerima alasannya lewat email dan notifikasi di Console. Kalau menurutmu penangguhan itu keliru, ajukan banding dari halaman proyeknya di Console, atau lewat email ke [`abuse@sakala.dev`](mailto:abuse@sakala.dev). Aturannya ada di [Kebijakan Penggunaan Wajar](/penggunaan-wajar).

Kalau penangguhan dibuka, Sakala menyalakan lagi aplikasimu kalau bisa. Kalau tidak, kamu perlu men-deploy ulang. Rinciannya ada di [Kebijakan Penggunaan Wajar](/penggunaan-wajar).

## 9. Berhenti memakai Sakala

Kamu bisa menghapus proyek atau akunmu kapan saja dari Console, dan bisa mengunduh salinan datamu lebih dulu. Penghapusan akun tidak bisa dibatalkan. Akunmu belum bisa dihapus selama kamu satu-satunya pemilik tim yang masih punya isi, atau selama database, bucket, atau Valkey di workspace pribadimu masih dalam proses dibuat. Akun admin Sakala harus dicabut dulu peran adminnya. Apa yang dihapus dan apa yang tetap ada dijelaskan di [Pemberitahuan Privasi](/privasi).

Kami bisa menutup akun yang berulang kali atau sengaja melanggar syarat ini. Belum ada fitur penangguhan untuk akun. Yang bisa kami tangguhkan sekaligus adalah semua proyek di workspace yang kamu miliki, termasuk workspace tim yang juga punya pemilik lain. Akunnya kami tutup secara manual.

Kalau layanan ini ditutup sebagai keputusan terencana, kami akan memberi tahu paling sedikit 90 hari sebelumnya, serta menyediakan ekspor konfigurasi proyek dan pengalihan alamat, sejauh hukum dan teknis memungkinkan. Insiden, perintah hukum, atau berhentinya dukungan sponsor bisa membuat pemberitahuan sepanjang itu tidak mungkin. Dalam keadaan itu, kami memberi tahu secepat keadaan memungkinkan.

## 10. Batas tanggung jawab

Sakala gratis dan masih pilot. Sejauh diizinkan hukum, pengelola tidak bertanggung jawab atas kerugian karena layanan berhenti, data hilang, atau aplikasimu tidak berjalan.

Bagian ini tidak menghapus hak yang menurut hukum tidak bisa dihapus, termasuk hakmu sebagai subjek data pribadi.

## 11. Open source dan layanan ini adalah dua hal berbeda

Kode Sakala berlisensi Apache License 2.0. Lisensi itu berlaku untuk kodenya, sedangkan syarat ini berlaku untuk layanan yang kami jalankan. Kamu bisa menjalankan Sakala di servermu sendiri, dan dalam hal itu syarat ini tidak berlaku.

Lisensi Apache 2.0 tidak memberi izin memakai nama dan logo Sakala. Aturannya ada di dokumen [Governance](/docs/proyek/governance).

Kalau suatu saat GMEDIA menawarkan kapasitas berbayar di atas kuota gratis, itu hubungan terpisah antara kamu dan GMEDIA. Saat ini layanan hanya menawarkan kuota gratis.

## 12. Perubahan syarat

Setiap perubahan mendapat versi baru. Perubahan yang berarti kami umumkan lebih dulu di situs ini dan lewat email akun sebelum berlaku.

Sampai kamu menyetujui versi baru syarat ini atau Kebijakan Penggunaan Wajar, kamu tidak bisa membuat proyek, database, bucket, atau Valkey, menganalisis ulang repository, men-deploy, rollback, me-restart, atau menjalankan jadwal secara manual, dan auto-deploy dilewati. Aplikasi yang sudah berjalan tidak dihentikan karena itu.

Di Console, yang terbuka sebelum kamu menyetujuinya hanya Pengaturan. Di sana kamu bisa mengunduh salinan data dan menghapus akun. Kalau kamu tidak setuju, kamu bisa berhenti memakai layanan.

## 13. Hukum yang berlaku

Syarat ini tunduk pada hukum Republik Indonesia. Kalau ada masalah, kami minta kamu menghubungi kami lebih dulu supaya bisa dibicarakan.

## 14. Kontak

- Umum: [`info@sakala.dev`](mailto:info@sakala.dev)
- Privasi dan data pribadi: [`privacy@sakala.dev`](mailto:privacy@sakala.dev)
- Abuse dan banding penangguhan: [`abuse@sakala.dev`](mailto:abuse@sakala.dev)

## 15. Riwayat versi

- `syarat-v2`, berlaku mulai [TANGGAL BERLAKU]. Menyebut bahwa banding penangguhan proyek bisa diajukan lewat Console, tidak hanya lewat email (bagian 8), dan bahwa semua proyek di workspace yang kamu miliki bisa ditangguhkan sekaligus (bagian 9). Memperbaiki penjelasan yang sudah tidak sesuai: aplikasi bisa dinyalakan lagi setelah penangguhan dibuka (bagian 8); custom domain, worker, jadwal, dan layanan terkelola sudah ada, dan berkas di dalam container juga hilang saat proyek tidur, di-restart, atau crash (bagian 3); lalu lintas keluar dari container sudah dibatasi (bagian 4); dan yang terbuka di Console sebelum kamu menyetujui versi baru hanya Pengaturan (bagian 12). Melengkapi penjelasan tentang alamat layanan (pembuka), log dan tidur (bagian 3), backup (bagian 4), siapa yang bisa melihat datamu (bagian 5), dan syarat menghapus akun (bagian 9). Sampai sehari sebelum tanggal itu, yang berlaku adalah `syarat-v1`.
- `syarat-v1`, berlaku 7 November 2026 sampai [SEHARI SEBELUM TANGGAL BERLAKU]. [Teks terakhirnya](https://github.com/gmedia/sakala-landing/blob/5b20c46b1d590ccf292aff87492d696f363aa21b/src/content/legal/syarat.md) tetap bisa dibaca di repository situs ini.
