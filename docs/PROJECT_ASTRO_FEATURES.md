# Sakala Landing Astro Feature Decisions

Dokumen ini mencatat keputusan penggunaan fitur Astro pada `sakala-landing`.
Tujuannya adalah menjaga situs tetap static-first sambil memakai fitur Astro
yang memberi manfaat terukur.

## Fitur Aktif

### Static Site Generation

Seluruh halaman dan endpoint publik dibangun secara statis. Jangan menambahkan
adapter atau runtime server tanpa kebutuhan produk yang disetujui.

### Content Collections

Dokumentasi dan changelog menggunakan content collections dengan schema Zod.
Pertahankan metadata yang dapat diverifikasi dan jangan menambahkan tanggal
update yang tidak benar-benar dipelihara.

### Sitemap

`@astrojs/sitemap` menghasilkan sitemap dari route indexable berdasarkan
konfigurasi `site`.

### Selective Prefetch

Astro prefetch aktif dengan `prefetchAll: false`. Prefetch hanya digunakan pada
jalur internal berintensi tinggi:

- navigasi utama desktop dan mobile;
- CTA dokumentasi;
- navigasi docs sebelumnya dan berikutnya;
- sidebar, mobile navigation, dan kartu index docs;
- logo menuju beranda.

Gunakan strategi `hover` untuk desktop dan `tap` untuk menu mobile. Jangan
mengaktifkan `prefetchAll`, `viewport`, atau `load` secara luas karena dapat
mengambil halaman yang tidak dibutuhkan pengguna.

### Internationalization

Routing i18n Astro aktif dengan `defaultLocale: "id"`, `locales: ["id", "en"]`,
dan `prefixDefaultLocale: false`. Bahasa Indonesia tidak memakai prefix sehingga
seluruh URL yang sudah terindeks tidak berubah, sedangkan Bahasa Inggris berada
di bawah `/en/`.

`@astrojs/sitemap` dikonfigurasi dengan opsi `i18n` agar sitemap memuat
`xhtml:link` alternate hanya untuk halaman yang benar-benar terbit dua bahasa.

String pengguna berada di `src/i18n/`. Tipe kamus diturunkan dari versi Bahasa
Indonesia, sehingga terjemahan yang belum lengkap gagal pada `astro check`.
Jangan menambahkan fallback yang menyajikan konten Bahasa Indonesia pada route
`/en/`.

### Astro Fonts

Aktif memakai `fonts` dengan `fontProviders.local()`. Berkas font berada di
`src/assets/fonts/` sebagai WOFF2 subset latin, bukan di `public/`, agar tidak
terduplikasi pada output build.

Bobot dibatasi: Montserrat 600 dan 700 untuk judul, Inter 400, 500, dan 600
untuk teks. Preload hanya untuk bobot di atas lipatan, yaitu Montserrat 700 dan
Inter 400. Lisensi SIL OFL kedua family disertakan di direktori yang sama.

Jangan menambah provider remote. Self-host menjaga build tetap reproducible dan
tidak menambah host pihak ketiga saat runtime.

### Progressive Enhancement Motion

Landing memakai dua skrip kecil. Sejak 30 November 2026 beranda Indonesia
menambah satu modul, `src/scripts/home-motion.ts`, yang memakai `motion/mini`
untuk dua urutan yang bisa dijeda; lihat "Gerak v5" di
`docs/PROJECT_LANDING_BUILD.md`.

Skrip inline pada `<head>` memasang `data-motion="on"` sebelum paint, hanya bila
JavaScript berjalan dan pengguna tidak meminta pengurangan gerak. Seluruh aturan
penyembunyian awal digerbangi atribut itu, sehingga tanpa JavaScript konten
naratif tampil apa adanya dan tidak pernah tersembunyi permanen.

Modul `src/scripts/becoming.ts` memakai `IntersectionObserver` untuk menyalakan
elemen saat masuk viewport. Elemen bertanda `data-sequence` menyalakan anaknya
secara berurutan; ini dipakai hanya untuk tahap deployment, karena ia memang
proses yang bergerak melewati tahap bernama.

Jangan menambah library animasi lain tanpa menunjukkan mengapa primitif ini
dan Motion tidak memadai. Untuk gerak yang terikat guliran, pakai CSS
scroll-driven animation, bukan pendengar scroll.

### RSS Changelog

`/rss.xml` dibangun sebagai static endpoint menggunakan `@astrojs/rss` dan
collection changelog. Feed diumumkan melalui RSS auto-discovery pada setiap
halaman.

Setiap item RSS harus mengarah ke pembaruan yang terlihat pada halaman
changelog. Jangan memasukkan roadmap atau janji yang belum menjadi pembaruan
publik.

## Fitur yang Ditunda

### ClientRouter dan View Transitions

Jangan menambahkan `ClientRouter` hanya untuk animasi. Fitur ini baru layak
dievaluasi ketika ada kebutuhan client-side navigation atau persistent state
lintas halaman yang terukur.

### Responsive Images

Terapkan `astro:assets` ketika konten mulai memakai gambar raster atau
screenshot. Logo SVG dan OG image saat ini belum membutuhkan pipeline responsive
image.

### Content Security Policy

Evaluasi setelah platform deployment dan kebutuhan script pihak ketiga stabil.
CSP harus diuji terhadap JSON-LD, metadata, analytics, dan header dari hosting.

### Experimental Features

Jangan mengaktifkan experimental flags tanpa kebutuhan spesifik, rencana
verifikasi, dan persetujuan terhadap risiko breaking change.
