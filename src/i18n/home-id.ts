/**
 * Salinan beranda versi 5 (Bahasa Indonesia), keputusan maintainer
 * 30 November 2026. Lihat `docs/landing/HOME_V5_AMENDMENT.md`.
 *
 * Disimpan terpisah dari `id.ts` karena beranda bahasa Inggris masih memakai
 * susunan enam bab (`id.home` dan `en.home`). Begitu beranda Inggris ikut
 * disusun ulang, berkas ini menjadi `home.id` dan `home.en` di kamus utama,
 * dan komponen bab lama dihapus.
 *
 * Aturan salinannya: h1 dan judul bagian literal, satu kalimat per gagasan,
 * frasa tebal membawa arti. Status fitur sama dengan halaman Produk; fitur
 * yang masih pilot selalu berlabel pilot.
 */
export const homeId = {
  hero: {
    kicker: "Platform deployment open-source",
    title: "Project di laptop, sekarang bisa dibuka orang lain.",
    sub: "Hubungkan repository GitHub. Sakala membangun dan menjalankannya, lalu memberinya alamat publik di *.sakala.app.",
    ctaPrimary: "Daftar dan deploy",
    ctaSecondary: "Lihat cara kerjanya",
    pilot: "Pilot terbuka, dengan batas pemakaian.",
    pilotLink: "Lihat batasnya",
    shotAlt:
      "Tangkapan layar Console Sakala, tab Ringkasan proyek katalog-buku: status Live, alamat katalog-buku.staging.sakala.app, repository gmedia/sakala-examples di branch main dan port 3000, tombol Redeploy, lalu diagram alur pengunjung dari Alamat lewat Sakala Edge dan Node ke Aplikasi yang Live dengan satu replika.",
    shotCaption:
      "Ringkasan proyek di Console. Tangkapan dari lingkungan uji, jadi alamatnya memakai staging.sakala.app.",
    /* Putaran deployment di samping judul. Nama tahap, lamanya, dan baris
       log disalin dari satu deployment nyata di lingkungan uji (tangkapan
       di bagian tiga langkah); hanya alamatnya yang data contoh. Animasinya
       memutar urutan itu lebih cepat, dan keterangannya mengatakan begitu. */
    run: {
      label: "Contoh satu deployment, dari repository sampai alamat",
      repo: "gmedia/sakala-examples",
      branch: "main",
      stages: [
        { name: "Menyalin repository", took: "3 detik" },
        { name: "Menganalisis proyek", took: "12 detik" },
        { name: "Build proyek", took: "38 detik" },
        { name: "Deploy proyek", took: "7 detik" },
        { name: "Mengecek aplikasi", took: "4 detik" },
        { name: "Menyiapkan routing", took: "9 detik" },
      ],
      statePending: "menunggu",
      stateRunning: "berjalan",
      stateDone: "berhasil",
      logLabel: "Log",
      logs: [
        "[railpack-build] #25 DONE 2.3s",
        "[runtime] > node src/server.js",
        "[runtime] Listening on port 3000",
        "Deployment succeeded.",
      ],
      live: "Live",
      url: "katalog-buku.sakala.app",
      total: "Selesai dalam 1 menit 13 detik",
      caption:
        "Urutan dari satu deployment di lingkungan uji, diputar lebih cepat. Alamatnya data contoh.",
      pause: "Jeda",
      resume: "Lanjutkan",
      replay: "Putar ulang",
    },
  },

  steps: {
    title: "Tiga langkah sampai punya alamat",
    items: [
      {
        title: "Hubungkan repository.",
        text: "Tempel URL repository GitHub, atau pilih repository privat lewat GitHub App.",
      },
      {
        title: "Periksa hasil pembacaan.",
        text: "Sakala memakai Dockerfile milikmu, atau Railpack kalau tidak ada. Setelannya bisa diubah sebelum build.",
      },
      {
        title: "Buka alamatnya.",
        text: "Setiap tahap tercatat bersama log-nya. Begitu aplikasinya sehat, alamatnya bisa dibagikan.",
      },
    ],
    guide: "Panduan deploy pertama",
    shotAlt:
      "Tangkapan layar halaman Deployment #1 di Console: banner Deployment berhasil, selesai dalam 1 menit 13 detik. Di kiri, tujuh tahapan yang semuanya berhasil: Menunggu antrean, Menyalin repository, Menganalisis proyek, Build proyek, Deploy proyek, Mengecek aplikasi, dan Menyiapkan routing. Di kanan, panel log yang berakhir dengan Listening on port 3000 dan Deployment succeeded.",
    shotCaption: "Satu deployment di Console: tahapan di kiri, log di kanan.",
  },

  project: {
    title: "Satu proyek, semua bagiannya",
    lead: "Web, worker, dan jadwal berjalan di satu proyek. Database dan bucket menyusul lewat pilot terbatas.",
    diagramLabel: "Diagram proyek katalog-buku",
    groups: {
      address: "Alamat",
      processes: "Proses",
      data: "Data",
    },
    address: "katalog-buku.sakala.app",
    nodes: [
      {
        key: "web",
        name: "Web",
        detail: "melayani alamat",
        status: "available",
        statusLabel: "Live",
      },
      {
        key: "worker",
        name: "Worker",
        detail: "pengingat",
        status: "available",
        statusLabel: "berjalan",
      },
      {
        key: "schedule",
        name: "Jadwal",
        detail: "laporan-harian, 02.00 WIB",
        status: "available",
        statusLabel: "aktif",
      },
      {
        key: "database",
        name: "PostgreSQL",
        detail: "database terkelola",
        status: "testing",
        statusLabel: "pilot terbatas",
      },
      {
        key: "bucket",
        name: "Bucket S3",
        detail: "penyimpanan berkas",
        status: "building",
        statusLabel: "pilot mulai 7 Des",
      },
    ],
    diagramCaption:
      "Data contoh. Kuota database dan bucket hanya diberikan ke workspace yang ikut pilot.",
    shotAlt:
      "Tangkapan layar jadwal laporan-harian di Console: status Aktif, berjalan pukul 02.00 WIB, berikutnya Selasa 1 Desember 2026 pukul 02.00 WIB, batas 60 detik, tombol Jalankan sekarang, Ubah jadwal, dan Jeda. Di bawahnya riwayat run dengan satu run Berhasil yang dijalankan manual, durasi 4 detik, kode keluar 0.",
    shotCaption: "Jadwal di Console, dengan riwayat run-nya.",
    alsoTitle: "Juga ada di setiap proyek",
    also: [
      { icon: "moon", label: "Tidur saat sepi, bangun saat dibuka" },
      { icon: "undo", label: "Rollback dan Restart" },
      { icon: "chart", label: "Metrik dasar" },
      { icon: "key", label: "Variabel dan secret" },
      { icon: "terminal", label: "Perintah rilis" },
      { icon: "folders", label: "Monorepo" },
      { icon: "users", label: "Workspace tim" },
      { icon: "layers", label: "Replika lewat profil batas" },
    ],
    more: "Lihat semua kemampuan dan statusnya",
  },

  failure: {
    title: "Kalau gagal, kamu tahu di tahap mana dan kenapa.",
    lead: "Console menunjuk tahap yang berhenti, menjelaskan penyebabnya, dan menaruh log-nya di tempat yang sama.",
    guide: "Membaca deployment yang gagal",
    /* Nama tahap mengikuti Console yang sebenarnya (lihat tangkapan
       deployment di bagian tiga langkah), supaya ilustrasi dan tangkapan
       layar di halaman yang sama tidak berbeda istilah. */
    card: {
      bannerTitle: "Deployment gagal",
      bannerSub:
        "Berhenti di tahap Mengecek aplikasi. Penjelasan dan log ada di bawah.",
      stages: [
        { name: "Menyalin repository", time: "08:41:02", state: "done" },
        { name: "Menganalisis proyek", time: "08:41:05", state: "done" },
        { name: "Build proyek", time: "08:41:17", state: "done" },
        { name: "Deploy proyek", time: "08:41:42", state: "done" },
        { name: "Mengecek aplikasi", time: "08:42:12", state: "failed" },
      ],
      stateDone: "berhasil",
      stateFailed: "gagal",
      explainLabel: "Yang terjadi",
      explainTitle:
        "Aplikasi berjalan, tetapi mendengarkan di port 5173, bukan 3000 yang diharapkan.",
      checkLabel: "Periksa",
      checks: [
        "variabel PORT dan alamat bind",
        "port yang diekspos di Dockerfile",
        "log runtime di bawah",
      ],
      logLabel: "Log",
      logs: [
        {
          t: "08:41:45",
          m: "app: listening on http://localhost:5173",
          error: false,
        },
        {
          t: "08:42:12",
          m: "Health check failed: no response on port 3000 after 30s",
          error: true,
        },
      ],
      note: "Ilustrasi dengan data contoh.",
    },
  },

  open: {
    title: "Kodenya terbuka. Batasnya tertulis.",
    facts: [
      {
        icon: "scale",
        label: "Lisensi",
        value: "Apache 2.0",
        href: "/open-source",
      },
      {
        icon: "code",
        label: "Kode",
        value: "Terbuka di GitHub",
        href: "github",
      },
      {
        icon: "handshake",
        label: "Didukung",
        value: "GMEDIA, sponsor pendiri",
        href: "/open-source",
      },
      {
        icon: "file",
        label: "Batas pilot",
        value: "Tertulis dan diumumkan",
        href: "/docs/batas-pilot",
      },
      {
        icon: "history",
        label: "Perubahan",
        value: "Dicatat bertanggal",
        href: "/changelog",
      },
    ],
    latestTitle: "Baru dirilis",
    latestAll: "Semua pembaruan",
    rss: "RSS",
  },

  faq: {
    title: "Sebelum mendaftar",
    items: [
      {
        q: "Apa saja yang bisa di-deploy?",
        a: "Aplikasi web dari repository GitHub, publik atau privat lewat GitHub App. Sakala memakai Dockerfile di repository-mu, atau Railpack kalau tidak ada. Proyek yang sama juga bisa menjalankan worker dan jadwal.",
        link: { label: "Panduan deploy pertama", href: "/docs/deploy-pertama" },
      },
      {
        q: "Ada batasnya?",
        a: "Ada. Workspace pribadi menampung 3 proyek dan 3 container yang berjalan bersamaan, dengan 20 build per jam. Proyek tidur setelah 30 menit tanpa pengunjung, lalu bangun saat dibuka. Selama pilot, Sakala bisa dipakai tanpa biaya.",
        link: { label: "Batas pilot", href: "/docs/batas-pilot" },
      },
      {
        q: "Cocok untuk aplikasi penting?",
        a: "Belum. Selama pilot belum ada jaminan uptime, SLA, atau pemulihan data. Untuk tugas, portofolio, dan demo, Sakala sudah bisa dipakai.",
        link: { label: "Pertanyaan umum", href: "/docs/faq" },
      },
      {
        q: "Bagaimana dengan data saya?",
        a: "Berkas yang ditulis aplikasi ke dalam container hilang setiap kali deploy baru selesai, jadi simpan data di database. Selama pilot, jangan menyimpan data sensitif di Sakala. Data akunmu diatur di Pemberitahuan Privasi.",
        link: { label: "Pemberitahuan Privasi", href: "/privasi" },
      },
      {
        q: "Project-ku tidak punya Dockerfile. Bisa?",
        a: "Bisa. Railpack mencoba mengenali project-mu dari isi repository. Kalau belum berhasil, isi sendiri perintah build dan start-nya, atau tambahkan Dockerfile.",
        link: { label: "Dockerfile dan Railpack", href: "/docs/dockerfile" },
      },
    ],
  },

  closing: {
    title: "Setiap karya bermula sebagai kemungkinan.",
    lead: "Mulai dari project yang sudah ada, atau dari salah satu contoh.",
    cta: "Daftar dan deploy",
    examples: "Lihat project contoh",
  },
} as const;

export type HomeCopy = typeof homeId;
