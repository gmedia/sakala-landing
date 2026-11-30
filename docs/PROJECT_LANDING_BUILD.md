# Konteks Implementasi Landing

Dokumen ini menggambarkan **apa yang benar-benar dibangun**, bukan apa yang
seharusnya dibangun. Arah kreatifnya tetap milik `docs/landing/`, dan bila
keduanya bertentangan, `docs/landing/` yang menang.

Versi ini menggambarkan beranda v5 (30 November 2026). Beranda v4 dan
alasannya ada di `docs/landing/V4_AUDIT_AND_DIRECTION.md` dan di riwayat git.

## Beranda v5

Beranda Indonesia dan Inggris memakai susunan v5 dari
`docs/landing/HOME_V5_AMENDMENT.md`, dengan komponen yang sama. Bedanya hanya
salinan, yang dipilih `HomePage.astro` lewat `t.home`.

| Bagian      | Komponen      | Isi                                                                        |
| ----------- | ------------- | -------------------------------------------------------------------------- |
| Hero        | `HomeHero`    | h1 literal, subjudul, aksi, syarat pilot, tangkapan Ringkasan (HP: panel)  |
| Cara kerja  | `HomeSteps`   | `id="cara-kerja"` (juga `#perjalanan`), tiga langkah, tangkapan deployment |
| Satu proyek | `HomeProject` | `ProjectDiagram` berstatus, tangkapan jadwal, kemampuan lain berikon       |
| Saat gagal  | `HomeFailure` | Eerie Black, `ClarityArtifact` dengan nama tahap Console                   |
| Terbuka     | `HomeOpen`    | lima fakta bertautan, tiga entri terbaru dari koleksi changelog, RSS       |
| FAQ         | `HomeFaq`     | `<details>` bawaan, lima pertanyaan                                        |
| Penutup     | `HomeClosing` | `id="ikuti-perkembangan"`, kalimat penutup, aksi dan tautan project contoh |

Komponen ada di `src/components/home/`. Bentuk salinannya `HomeCopy` di
`src/i18n/home.ts`; isinya `src/i18n/home-id.ts` dan `src/i18n/home-en.ts`,
dipasang sebagai `home` di kamus `id.ts` dan `en.ts`. Console baru berbahasa
Indonesia, jadi versi Inggris memakai tangkapan yang sama dengan keterangan
dan teks alt yang mengatakannya.
Tangkapan Console (`src/assets/console/`) dirender `ConsoleShot` ke AVIF dan
WebP lewat `astro:assets`; hanya hero yang dimuat segera. Di bawah lebar `sm`
tangkapan deployment dan jadwal disembunyikan karena terlalu kecil untuk
dibaca, dan hero memakai potongan khusus HP. Ikon dari `@lucide/astro`
(`HomeIcon`), dirender saat build.

### Gerak v5

Arah dan batasnya ada di `docs/landing/HOME_V5_AMENDMENT.md`, bagian "Lapisan
gerak". Geraknya tiga jenis: urutan yang diputar, gerak terikat guliran, dan
tanggapan atas tindakan pengunjung.

| Gerak                           | Tempat                                | Cara                                               |
| ------------------------------- | ------------------------------------- | -------------------------------------------------- |
| Putaran deployment (hero)       | `DeployRun`, `scripts/home-motion.ts` | garis waktu Motion di atas Web Animations API      |
| Cahaya di tepi kartu deployment | `.deploy-run-ring`                    | bagian dari garis waktu yang sama                  |
| Aliran di kisi hero             | `scripts/hero-flow.ts`, `.hero-flow`  | Canvas 2D, mengikuti event `run:*` dari putaran    |
| Kartu gagal                     | `ClarityArtifact` dengan `animated`   | garis waktu Motion, diputar sekali saat terlihat   |
| Tiga permintaan di diagram      | `ProjectDiagram`, `home-motion.ts`    | garis waktu Motion, sekali saat diagram di tengah  |
| Tangkapan hero rebah lalu tegak | `.hero-shot` di `global.css`          | CSS scroll-driven animation (`animation-timeline`) |
| Rel dan nomor tiga langkah      | `HomeSteps`                           | CSS scroll-driven animation                        |
| Diagram proyek tersusun         | `ProjectDiagram`                      | CSS scroll-driven animation, jendela per `--part`  |
| Bagian gagal melebar            | `.fail-surface` di `HomeFailure`      | CSS scroll-driven animation pada `clip-path`       |
| Mark penutup menggambar diri    | `BrandMark` dengan `draw`             | CSS scroll-driven animation                        |
| Sorotan kursor                  | `[data-spot]` di `global.css`         | CSS; posisi kursor ditulis `home-motion.ts`        |
| Tombol, FAQ, pindah halaman     | `.btn`, `HomeFaq`, `@view-transition` | transisi CSS dan View Transitions lintas dokumen   |

Aturan yang dipegang semuanya:

- **HTML adalah keadaan akhir.** Semua tahap berhasil, log lengkap, alamat
  tampil, kartu gagal sudah menjelaskan. Keadaan awal (tahap menunggu, alamat
  belum ada) hanya dipasang CSS ketika `data-motion="on"`, lalu skrip
  memutarnya. Tanpa JavaScript atau dengan `prefers-reduced-motion` tidak ada
  yang disembunyikan.
- **Pengaman.** Keadaan awal membawa animasi CSS yang mengembalikan keadaan
  akhir setelah 8 detik. Kalau modul skripnya gagal dimuat, konten tetap
  muncul.
- **Keadaan sementara tidak dibacakan.** Teks "menunggu" dan "berjalan"
  `aria-hidden`; pembaca layar menerima keadaan akhir tiap tahap.
- **Putaran hero bisa dijeda.** Bersama aliran di latarnya ia berjalan
  sekitar 8 detik dan mulai sendiri, jadi ada tombol Jeda, Lanjutkan, dan
  Putar ulang yang berlaku untuk keduanya.
- **Gerak terikat guliran hanya menganimasikan `transform` dan `opacity`**
  (kecuali warna tiga lencana langkah dan goresan mark), dan hanya aktif di
  dalam `@supports (animation-timeline: view())`. Browser tanpa dukungan
  melihat keadaan akhir.
- Bagian yang punya view timeline tidak boleh berada di dalam leluhur
  `overflow: hidden`, karena leluhur itu menjadi scroll container dan
  timeline-nya berhenti. Hero dan bagian gagal memakai `overflow: clip`.

#### Pustaka: Motion

`motion` 14.14.0 (MIT, motion.dev), dipakai lewat `motion/mini`
(`animateSequence`) dan `inView`. Ini satu-satunya pustaka animasi di
repository, dan hanya dimuat di beranda (kedua bahasa).

Alasannya: dua urutan di atas adalah garis waktu belasan elemen dengan posisi
waktu masing-masing yang harus bisa dijeda, dilanjutkan, dibatalkan, dan
diputar ulang sebagai satu kesatuan. `becoming.ts` milik beranda v4 (sudah
dihapus) menyusun urutan dengan `setTimeout`, yang tidak bisa dijeda. Menulis penjadwal sendiri di atas Web
Animations API berarti membuat ulang pustaka yang sudah ada. `motion/mini`
menyusun urutan langsung menjadi animasi WAAPI, sehingga geraknya berjalan
di compositor dan tetap halus di HP yang lambat.

Yang ditimbang dan tidak dipakai: GSAP (bebas biaya, tetapi lisensinya bukan
lisensi OSI, sedangkan Motion setara untuk kebutuhan ini dan berlisensi
MIT); entri penuh `motion` (sekitar 26 KB gzip, lima kali `motion/mini`);
`scroll()` milik Motion (CSS scroll-driven animation sudah cukup dan tanpa
JavaScript); Lenis atau smooth scroll lain (mengambil alih guliran
pengunjung); `ClientRouter` Astro (View Transitions lintas dokumen bawaan
browser memberi efek yang sama tanpa JavaScript); island framework UI
(interaksinya satu tombol, skrip biasa lebih ringan).

#### Aliran di kisi hero: Canvas 2D tanpa pustaka

`scripts/hero-flow.ts` menggambar denyut yang berjalan di garis kisi
`.possibility-field` (sel 42 px) dengan Canvas 2D bawaan browser. Rutenya
dihitung dari posisi teks, kartu, dan tangkapan: masuk lewat pita di atas
teks, celah antara teks dan kartu, tepi kanan, atau atas; keluar lewat celah
yang sama menuju tangkapan. Rute tidak pernah melintasi kotak teks.

Kenapa tidak WebGL (three.js, ogl), Rive, atau Lottie: yang digambar belasan
ruas garis dan beberapa lingkaran per frame, jauh di bawah titik ketika GPU
dibutuhkan, dan bentuknya milik halaman ini sendiri, jadi pustaka hanya akan
menyumbang pembungkus konteks. Rive dan Lottie butuh aset yang dibuat di alat
desainnya. Canvas 2D menutup kebutuhan ini dengan 2,4 KB.

Ia tidak berjalan sendiri. `home-motion.ts` mengirim `run:start`,
`run:pause`, `run:resume`, `run:live`, dan `run:done` dari elemen
`[data-deploy-run]`; aliran masuk selama deployment berjalan, keluar setelah
Live, lalu berhenti. Garis waktu putaran ditahan sampai aliran keluar
selesai, jadi tombol Jeda berlaku untuk keduanya. Sesudah itu canvas hanya
menggambar ketika kursor bergerak di hero (kisi di sekitarnya menyala dan
percikan pendek berjalan dari persimpangan terdekat).

Batasnya: hanya dimuat bila `data-motion="on"` dan lebar layar minimal 64rem.
Loop `requestAnimationFrame` berhenti ketika tidak ada yang digambar, ketika
tab tersembunyi, dan ketika hero keluar layar. Tanpa canvas, latar hero
adalah `.hero-traces`: beberapa ruas statis di kisi yang sama.

#### Ukuran

Gzip, build 30 November 2026: modul urutan beserta Motion 7,3 KB, aliran
kisi 2,4 KB, pemuatnya 1,2 KB. Semuanya dimuat lewat `import()` setelah
`load` dan hanya bila `data-motion="on"`, jadi tidak berebut jaringan dengan
CSS dan gambar layar pertama, dan pengunjung yang meminta pengurangan gerak
tidak mengunduhnya.

Dua jebakan build yang sudah kena:

- Gaya komponen gerak ditulis `<style is:inline>`. Sebagai gaya ber-scope
  biasa ia membuat berkas CSS halaman melewati batas inline Astro dan menjadi
  satu permintaan pemblokir render tambahan.
- Di `global.css`, properti animasi untuk scroll-driven animation ditulis
  satu per satu. Lightning CSS menggabungkan `animation-timeline` ke dalam
  shorthand `animation`, dan browser menolak deklarasi gabungan itu.

## Artefak

Ilustrasi bukan gambar, melainkan konstruksi HTML dan CSS di
`src/components/artifact/`. Tidak ada pustaka diagram, tidak ada aset yang
perlu diunduh.

| Komponen            | Membawa                                                           | Klasifikasi      |
| ------------------- | ----------------------------------------------------------------- | ---------------- |
| `ClarityArtifact`   | Banner gagal, timeline dengan satu tahap ✕, penjelasan, panel log | design direction |
| `OpenProofArtifact` | Bukti keterbukaan, bukan label                                    | actual           |
| `DeployRun`         | Putaran satu deployment nyata di hero, dipercepat                 | actual           |
| `ProjectDiagram`    | Satu proyek dengan web, worker, jadwal, dan data pilot            | conceptual       |
| `ConsoleShot`       | Tangkapan Console asli (beranda dan Produk)                       | actual           |
| `ArtifactFigure`    | Pembungkus figure, figcaption, dan penanda kematangan (`note`)    | —                |

Grammar artefak berlabel _design direction_ dipinjam dari Console Wave 1
(Figma, section Deployment detail `724:1713`, Create Project `1259:1491`,
Dashboard `1037:2984`): banner status, strip meta, timeline dengan lingkaran
keadaan, panel log, kartu analisis, kotak URL. Chrome Console (sidebar,
profil, breadcrumb) tidak ikut. Nama tahap mengikuti Console, ditulis natif
per bahasa.

Aturan yang berlaku untuk semuanya:

- artefak dibangun dengan HTML semantik dan reading order yang utuh;
- `ArtifactFigure` menambahkan figcaption dan penanda kematangan. Padanan
  tekstual khusus hanya diperlukan untuk artefak yang murni visual;
- status tidak pernah disampaikan lewat warna saja — tiap keadaan tahap
  membawa teksnya sendiri (`selesai` / `sedang berjalan` / `menunggu` /
  `gagal`);
- artefak yang menggambarkan alur yang belum berjalan wajib menyatakannya;
- seluruh dekorasi `aria-hidden`;
- komposisinya utuh tanpa JavaScript.

## Token

Sumbernya `src/styles/global.css`. Tangga permukaan:

```txt
canvas   #FBFBFA   ground terang
surface  #FFFFFF   kartu dan artefak
deep     #08413D   teal pekat, dipakai kartu deployment di hero
depth    #1E1E1D   Eerie Black, dipakai bagian "Kalau gagal"
```

Gradient hanya dipakai ketika sesuatu berpindah keadaan: garis tahap yang
terisi, bloom di belakang kartu deployment yang hidup, rona merah satu denyut
di belakang kartu gagal.
Hanya keluarga teal dan netral; ramp Burnt Orange dan Eerie Black belum ada
di Figma, jadi tidak ada shade yang dikarang.

Tiap keluarga permukaan punya tone kontrolnya sendiri. `LanguageSwitcher`
memiliki `light`, `deep`, dan `depth`.

## Social preview

`scripts/og/generate.mjs` membuat `public/og/<slug>.png` dan
`public/og/en/<slug>.png` untuk produk, filosofi, roadmap, open-source, docs,
dan changelog. Judul digambar sebagai path glyph dari WOFF2 di
`src/assets/fonts` lewat `fontkitten`, dirasterisasi `sharp`; keduanya sudah
hadir sebagai dependency Astro, jadi tidak butuh font sistem maupun browser.
`src/data/og.ts` memetakan path ke berkasnya; beranda dan halaman lain memakai
`og/default.png`. Jalankan ulang bila judul halaman berubah, lalu commit
hasilnya — build tidak memanggilnya.

## Dokumentasi publik

Dua jalur di `src/content/docs/`, disusun oleh `src/data/docs.ts`.

Jalur pertama menjelaskan persoalan dan arahnya, jalur kedua menjelaskan
mesinnya. Kunci track `panduan` dipertahankan karena dipakai frontmatter setiap
dokumen, tetapi salinannya berbunyi "Pengantar", bukan "Panduan".

Selama Sakala belum tersedia sebagai layanan publik, dokumentasi tidak boleh
berbentuk panduan pakai. Halaman penggunaan yang tidak punya penerus diarahkan
ke hub; perjalanan deployment diarahkan ke rancangan alur teknis yang
ekuivalen.

## Anchor yang sudah dikunci

```txt
Green Teal    #0F766E
Burnt Orange  #C2670E
Eerie Black   #1E1E1D
```

Tipografi adalah pasangan, bukan satu keluarga:

```txt
Brand / Display / Heading   Montserrat   --font-display
Body / Reading / Long-form  Inter        --font-sans
Mono / Technical artifact   monospace    --font-mono
```

Log di landing memakai monospace walaupun rancangan Console memakai
Montserrat; `PRODUCT_ARTIFACTS.md` §2 yang berlaku di sini.

## Yang masih terbuka

- Ramp penuh Burnt Orange dan Eerie Black belum tersedia di Figma. Hanya
  nilai anchor yang dipakai; tidak ada shade yang dikarang.
- Komposisi diverifikasi lewat screenshot headless di 1440 px dan 390 px,
  termasuk keadaan tengah animasi. Belum diuji di perangkat nyata maupun
  pembaca layar; itu tinjauan manual yang tetap layak sebelum rilis.
- Kata yang tampil di `main` beranda, termasuk teks artefak: sekitar 526
  (Indonesia) dan 610 (Inggris), dengan jumlah karakter yang hampir sama.
