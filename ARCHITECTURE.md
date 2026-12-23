# Arsitektur Sakala Landing

## Tujuan

`sakala-landing` merupakan website publik, entry point SEO, dan calon pusat konten Sakala pada `sakala.dev`. Situs ini tidak menjalankan fungsi control plane atau runtime deployment.

## Mengapa Astro

Astro sesuai untuk halaman marketing dan dokumentasi yang sebagian besar berupa konten statis. Output SSG menghasilkan halaman ringan, mudah di-cache, dan tidak memerlukan server aplikasi saat dipublikasikan.

## Strategi SSG-First

- Semua halaman utama dirender saat build.
- Interaksi sederhana menggunakan HTML native seperti `details`, bukan JavaScript client yang berat.
- Tidak ada runtime server atau pemanggilan Sakala API dari JavaScript. Satu-satunya yang mengirim data ke API adalah formulir HTML di halaman laporan penyalahgunaan (lihat di bawah).

## Struktur Komponen

- `BaseLayout.astro` menyatukan metadata SEO, canonical URL, dan Open Graph.
- `LandingLayout.astro` membungkus halaman publik dengan header/footer.
- `DocsLayout.astro` memberi navigasi dokumentasi konsisten.
- Komponen pada `landing/` dan `ui/` tetap presentasional dan statis.

## Arah Visual Landing

Landing menggunakan pendekatan editorial untuk developer muda: headline ekspresif, ritme bento yang tidak seragam, tekstur kertas dan grid berbasis CSS, serta copy Bahasa Indonesia yang lebih conversational. Visual khas produk berada pada komponen `DeploymentReceipt`, `FlowPath`, dan `StatusStrip`; semuanya berupa HTML/SVG statis tanpa island atau runtime JavaScript.

Animasi kecil pada catatan dan titik alur hanya menggunakan CSS dan menghormati `prefers-reduced-motion`.

## Content Collections

Koleksi `docs` menghasilkan route dokumentasi dan validasi frontmatter. Koleksi `changelog` menyediakan pembaruan publik yang terstruktur. Koleksi `legal` berisi tiga dokumen hukum yang terbit di `/privasi`, `/syarat`, dan `/penggunaan-wajar`; tanggal berlakunya hanya ada di `src/data/legal.ts`, dan route `/en/...` menampilkan teks Indonesia yang sama seperti dokumen kanonik. Blog atau tutorial dapat ditambahkan sebagai collection baru setelah kebutuhan editorial jelas.

## Halaman Laporan Penyalahgunaan

`/lapor` dan `/en/report` berisi formulir HTML biasa yang mengirim `POST` ke `/api/v1/public/abuse-reports` di Sakala API. API memeriksa Turnstile, lalu mengembalikan pelapor dengan `303` ke halaman terima kasih (`?ref=…`) atau ke formulir (`?error=…`). Kontraknya `docs/ABUSE.md` di `sakala-api`.

**Sakelar.** Halamannya hanya ada bila `PUBLIC_TURNSTILE_SITE_KEY` terisi saat build. Tanpa kunci itu halaman, entri sitemap, dan tautan di footer tidak ikut dibangun (`src/integrations/abuse-report-pages.ts`, `src/data/abuse-report.ts`). Site key bersifat publik; secret key hanya untuk API. Cara menyalakannya di production:

1. Pastikan pemberitahuan privasi dan kebijakan penggunaan yang memuat formulir ini sudah berlaku, lalu nyalakan `SAKALA_ABUSE_REPORTS_ENABLED` dan isi `TURNSTILE_SECRET_KEY` di API.
2. Isi variabel repository GitHub Actions `PUBLIC_TURNSTILE_SITE_KEY` (Settings, Secrets and variables, Actions, tab Variables) dengan site key-nya.
3. Rilis versi baru. Workflow release meneruskan nilainya ke image.

Untuk mematikannya, kosongkan variabel itu lalu rilis lagi, sebelum fitur di API dimatikan. Merge ke `main` saja tidak menyalakan apa pun.

**Mencoba di lokal.** Pakai kunci uji Cloudflare: `PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run dev`. `PUBLIC_API_URL` mengganti tujuan formulirnya. CI membangun situs dalam dua keadaan dan memeriksanya dengan `npm run check:report-pages`.

**Turnstile dan CSP.** Skrip Cloudflare hanya dimuat di dua halaman formulir. Empat halaman laporan membawa Content Security Policy sendiri lewat `<meta>`, ditambahkan setelah build dengan hash skrip inline-nya; halaman lain tidak berubah. `form-action` memuat origin API dan `'self'`, karena browser juga memeriksa tujuan redirect. Server pengembangan tidak memasang CSP.

**Isian pelapor.** Alamat halaman hanya membawa kode salah dan nama isian. Isiannya disimpan di `sessionStorage` tab itu sejak tombol kirim ditekan, lalu dihapus saat halaman formulir atau halaman terima kasih terbuka lagi. Kalau API tidak pernah mengembalikan pelapor, isian itu tetap ada sampai salah satu halaman itu dibuka atau tabnya ditutup. Kalau tidak bisa dikembalikan, halamannya mengatakan itu. Tanpa JavaScript, Turnstile tidak bisa lolos, jadi formulirnya diganti petunjuk melapor lewat email.

## SEO dan Domain

Konfigurasi site menggunakan `https://sakala.dev`. Sitemap dan `robots.txt` dapat ditemukan crawler, sementara setiap halaman memperoleh metadata canonical dan default social preview. Console berada pada `app.sakala.dev`, control plane API berada pada `api.sakala.dev`, dan aplikasi pengguna berada pada `*.sakala.app`, domain terpisah dari `sakala.dev` (ADR-016).
