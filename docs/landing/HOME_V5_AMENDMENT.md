# Amandemen Beranda v5: judul literal, Console di layar pertama

Tanggal keputusan: 30 November 2026, oleh maintainer.
Berlaku untuk: beranda Bahasa Indonesia sejak PR #105, dan beranda bahasa
Inggris sejak bagian "Versi Inggris" di bawah.

Amandemen ini menang atas dokumen lain di paket `docs/landing/` dan atas
`CLARITY_AMENDMENT.md` untuk hal yang diaturnya. Bagian lain paket tetap
mengikat: identitas merek, batas fakta, aturan gerak, dan aturan artefak.

## Yang berubah

1. **h1 dan judul bagian beranda wajib literal.** Judul menyebut pekerjaan
   atau fitur yang dibicarakan. `CLARITY_AMENDMENT.md` sebelumnya membolehkan
   headline puitis selama subheadline membawa fakta. Itu dicabut untuk
   beranda: h1-nya sekarang "Project di laptop, sekarang bisa dibuka orang
   lain."
2. **Kalimat puitis pindah ke penutup dan Filosofi.** "Setiap karya bermula
   sebagai kemungkinan." menjadi judul penutup beranda. Kalimat puitis lain
   yang dulu menjadi judul bab ("Sederhana tidak harus berarti tersembunyi.",
   "Yang membantu orang belajar seharusnya dapat ikut dipelajari.") tinggal
   di halaman Filosofi. Prinsip lainnya sudah ada di sana.
3. **Produk asli di layar pertama.** Demo beranda berupa tangkapan Console
   asli, bukan ilustrasi. Tangkapan diambil dari Console staging dengan akun
   demo, dipotong ke kolom utama supaya sidebar (email akun dan menu fitur
   yang belum tersedia) tidak ikut, dan diperbarui setiap rilis Console yang
   mengubah tampilannya. Skrip pengambilnya disimpan
   maintainer di luar repository ini, bersama akun demo staging.
4. **Susunan beranda** mengikuti Arah B dari riset 30 November 2026, ditambah
   tiga unsur Arah A:

   ```txt
   Hero          h1 literal, subjudul, satu aksi utama, syarat pilot,
                 tangkapan Ringkasan proyek (di HP satu panel statis)
   Cara kerja    tiga langkah + tangkapan deployment (tahapan dan log)
   Satu proyek   diagram web, worker, jadwal, database dan bucket (berlabel
                 pilot) + tangkapan jadwal + kemampuan lain berikon
   Saat gagal    kartu "Deployment gagal" di permukaan Eerie Black, satu-
                 satunya momen berani
   Terbuka       lima fakta yang bisa dibuka + tiga entri changelog terbaru
   FAQ           "Sebelum mendaftar", lima keberatan yang dijawab jujur
   Penutup       "Setiap karya bermula sebagai kemungkinan." + aksi diulang
   ```

5. **Ukuran.** Target sekitar 400 kata yang tampil di `main` (jawaban FAQ
   yang terlipat tidak dihitung) dan 6 sampai 7 layar desktop.
6. **Label pilar Produk berbahasa Indonesia:** Hubungkan, Bangun, Jaga,
   Jelajahi, Belajar (sebelumnya Create, Manifest, Operate, Explore, Learn).
7. **GMEDIA disebut dalam teks**, tanpa logo.

## Versi Inggris (30 November 2026, malam)

Beranda `/en/` memakai susunan, komponen, gerak, dan aksesibilitas yang
sama dengan versi Indonesia; yang berbeda hanya salinannya
(`src/i18n/home-en.ts`), ditulis natif dalam bahasa Inggris, bukan
diterjemahkan kalimat per kalimat.

- **h1:** "From your laptop to a link anyone can open." Ia membawa busur yang
  sama dengan h1 Indonesia (dari laptop ke sesuatu yang bisa dibuka orang
  lain) dan menyebut hasilnya secara konkret, yaitu sebuah link. Usulan
  "Your project on your laptop, now open to anyone." tidak dipakai karena
  "open to anyone" dalam bahasa Inggris juga berarti "terbuka untuk siapa
  saja ikut", yang bertabrakan dengan "open source" dan "open pilot" di
  halaman yang sama, dan "your" yang berulang terdengar kaku.
- **Console hanya berbahasa Indonesia.** Tangkapannya tetap tangkapan asli;
  keterangan dan teks alt-nya menyebut bahwa Console berbahasa Indonesia, dan
  label di layar dikutip beserta artinya seperti di dokumentasi Inggris.
  Tangkapan berbahasa Inggris tidak dibuat.
- **Kartu yang diputar adalah ilustrasi HTML**, jadi nama tahapnya ditulis
  dalam bahasa Inggris (Copying repository, Analyzing project, dan
  seterusnya), dipadankan dengan nama tahap Console seperti di
  `/en/docs/deploy-pertama`. Lama tahap, log, dan urutannya tetap dari
  deployment nyata yang sama.
- **Biaya pilot** ditulis faktual: "Sakala can be used at no cost during
  the pilot", tanpa kata "free".
- **Label pilar Produk:** Connect, Build, Run, Explore, Learn. "Run" dipilih
  untuk "Jaga" karena isinya hal yang terjadi setelah aplikasi berjalan
  (variabel, log, tidur, replika, rollback, data); "Keep" tidak lazim sebagai
  label, dan "Operate" terdengar seperti alat ops.
- **Jumlah kata** lebih banyak daripada versi Indonesia (sekitar 610 lawan
  526 kata yang tampil di `main`, termasuk teks artefak), karena bahasa
  Inggris butuh kata sandang; jumlah karakternya hampir sama.

## Alasan

Pembaca utama beranda adalah mahasiswa dan anak magang yang datang dari HP
dan belum pernah deploy. Keputusan pertama mereka adalah "ini untukku dan aku
bisa", bukan "aku setuju dengan filosofinya". Di beranda v4 judul pertama
("Setiap karya bermula sebagai kemungkinan.") tidak menyebut kategori produk,
dan di HP subjudul yang menjelaskannya baru muncul setelah dua tombol. Situs
lain di kategori yang sama memperlihatkan produk di layar pertama dan
judulnya langsung menyebut pekerjaannya. Riset lengkapnya, termasuk tinggi
halaman dan jumlah kata 14 situs pembanding, disimpan maintainer di luar
repository ini (`REDESIGN_RISET_2026-11-30`).

Identitas Sakala tetap dibawa oleh artefaknya sendiri, yaitu tahap yang
bernama dan kartu gagal yang menjelaskan penyebabnya, bukan oleh judul yang
puitis.

## Yang tetap

- Batas fakta `CLARITY_AMENDMENT.md`: tanpa daftar framework, tanpa pesaing,
  tanpa "production-ready", tanpa angka atau testimoni yang tidak bisa
  dibuktikan. Ditambah dari brand kit: tanpa kata "gratis" dan klaim
  kecepatan; biaya pilot ditulis faktual ("bisa dipakai tanpa biaya").
- Fitur yang belum tersedia untuk semua orang selalu berlabel. Status di
  diagram beranda sama dengan halaman Produk.
- Gerak: teks tampil statis, hanya artefak yang menjadi, semua konten tampil
  tanpa JavaScript dan dengan `prefers-reduced-motion`.
- Token warna, Montserrat dan Inter, dan satu permukaan gelap untuk satu
  momen.

## Lapisan gerak (30 November 2026, sore)

Setelah v5 tayang, maintainer menilai beranda masih terasa seperti situs
biasa dibanding situs pembandingnya. Susunan, h1, dan salinan v5 tidak
berubah; yang ditambahkan adalah gerak pada artefaknya. Bagian ini
mengamandemen dua kalimat di paket ini: "hanya artefak yang menjadi" tetap
berlaku, tetapi artefak kini boleh **diputar sebagai proses**, dan satu
pustaka animasi kecil boleh dipakai untuk itu.

1. **Satu urutan yang berjalan sendiri: putaran deployment di hero.** Di
   samping judul, satu deployment berjalan dari repository sampai alamat:
   tahap menyala satu per satu, log mengikuti, lalu alamat muncul dengan
   status Live. Nama tahap, lamanya, dan baris log disalin dari satu
   deployment nyata di lingkungan uji; alamatnya data contoh. Keterangannya
   menyebut bahwa urutan itu diputar lebih cepat, supaya tidak terbaca
   sebagai klaim kecepatan. Urutan berjalan sekali, punya tombol Jeda dan
   Putar ulang (WCAG 2.2.2), dan tidak berulang sendiri.
2. **Kartu "Deployment gagal" diputar sekali saat terlihat.** Tahap berhasil
   satu per satu, tahap terakhir sempat berjalan lalu berhenti, kemudian
   banner, baris log, dan penjelasannya muncul berurutan. Ini tetap
   satu-satunya momen berani; rona merahnya satu denyut, bukan kedipan.
3. **Yang terikat guliran:** tangkapan Console hero rebah lalu tegak, nomor
   tiga langkah menyala bersama relnya, diagram proyek tersusun menurut
   urutan produk (alamat, proses, lalu data pilot), dan mark di penutup
   menggambar dirinya. Semuanya CSS scroll-driven animation, hanya
   `transform` dan `opacity`, dan berjalan mundur bila digulir balik.
4. **Yang menjawab tindakan pengunjung:** tombol terangkat dan tertekan,
   jawaban FAQ membuka dengan tinggi yang tumbuh, dan perpindahan halaman
   memudar lewat View Transitions lintas dokumen bawaan browser.
5. **Teks tetap statis.** Judul, paragraf, dan tombol tidak pernah memudar
   masuk.

Yang tidak berubah: tanpa JavaScript atau dengan `prefers-reduced-motion`
halaman tampil lengkap di keadaan akhirnya; tidak ada scroll hijacking,
smooth scroll buatan, atau animasi yang berulang terus.

### Visual ekspresif (keputusan maintainer, 30 November 2026 malam)

Lapisan pertama dinilai rapi tetapi masih tenang. Maintainer mengizinkan
visual yang lebih berani dan mengamandemen `AGENTS.md` ("Motion rules")
untuk itu. Yang dibuka, beserta batasnya:

1. **Aliran di kisi hero.** Denyut cahaya teal berjalan di garis kisi latar:
   masuk ke kartu deployment selama deployment-nya diputar, lalu keluar ke
   tangkapan Console ketika alamatnya Live, dan bingkai tangkapan itu
   menyala. Ini menggambarkan hal yang sama dengan kartunya ("Source →
   Sakala → Reality"), bukan fitur lain. Alirannya mengikuti putaran
   deployment, jadi berhenti bersamanya dan ikut tombol Jeda. Sesudah itu
   canvas diam; kisi hanya menyala di sekitar kursor ketika pengunjung
   menggerakkannya. Rutenya tidak pernah lewat di belakang teks.
2. **Cahaya di tepi kartu deployment** selama ia berjalan.
3. **Sorotan kursor** pada elemen yang bisa diklik: tombol, baris fakta
   (kini seluruh barisnya tautan), entri rilis, dan pertanyaan FAQ.
4. **Tiga permintaan di diagram proyek** setelah diagramnya tersusun: alamat
   menyala, titik turun, kotak Web menerimanya. Berhenti sendiri.
5. **Bagian "Kalau gagal" masuk sebagai panel** bersudut bulat yang melebar
   sampai penuh.

Batasnya: canvas hanya dibuat bila gerak diizinkan dan layar lebar (di HP
hero satu kolom dan tidak ada celah untuk dilalui); tanpa itu latarnya jejak
statis di kisi. Loop canvas berhenti ketika tidak ada yang digambar, ketika
tab tersembunyi, dan ketika hero keluar layar. WebGL, Rive, dan Lottie tidak
dipakai: gambarnya belasan ruas garis per frame, cukup dengan Canvas 2D
bawaan browser.

Rincian teknis, alasan memakai pustaka, dan ukurannya ada di
`docs/PROJECT_LANDING_BUILD.md`.
