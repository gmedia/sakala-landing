import type { ReportCopy } from "./report";

export const reportId: ReportCopy = {
  title: "Laporkan Penyalahgunaan — Sakala",
  description:
    "Laporkan aplikasi di Sakala yang menipu, menyebarkan malware, atau mengganggu sistem lain. Tidak perlu punya akun.",
  eyebrow: "Laporan penyalahgunaan",
  heading: "Laporkan aplikasi yang merugikan orang",
  lead: "Untuk aplikasi yang berjalan di Sakala, biasanya beralamat sakala.app, yang menipu, menyebarkan malware, atau mengganggu sistem lain. Kamu tidak perlu punya akun.",
  home: "Beranda",

  victim: {
    title: "Terlanjur mengisi data atau mengirim uang? Urus ini dulu.",
    steps: [
      {
        label: "Kata sandi.",
        text: "Ganti sekarang lewat alamat resmi layanannya, juga di akun lain yang memakai kata sandi yang sama.",
      },
      {
        label: "Kartu, PIN, atau OTP.",
        text: "Hubungi bank atau dompet digitalmu lewat nomor di kartu atau aplikasi resminya, lalu minta aksesnya diblokir.",
      },
      {
        label: "Uang sudah terkirim.",
        text: "Hubungi bankmu sekarang juga, lalu lapor ke Indonesia Anti-Scam Centre di",
        link: {
          label: "iasc.ojk.go.id",
          href: "https://iasc.ojk.go.id",
          after: ". Kalau ragu, telepon Kontak OJK di 157.",
        },
      },
      {
        label: "File terlanjur dibuka.",
        text: "Putuskan internet di perangkat itu, pindai dengan antivirus, dan jangan login ke akun apa pun dari sana.",
      },
    ],
    limit:
      "Kami bisa menghentikan aplikasinya, tetapi tidak bisa mengembalikan uang atau akunmu.",
  },

  form: {
    title: "Isi laporan",
    optional: "tidak wajib",
    choose: "Pilih salah satu",
    fields: {
      target_url: {
        label: "Alamat yang bermasalah",
        hint: "Salin selengkapnya, misalnya contoh.sakala.app/login. Kamu tidak perlu membukanya lagi.",
        error:
          "Isi satu alamat situs, misalnya contoh.sakala.app/login. Paling panjang 2.048 karakter.",
      },
      category: {
        label: "Jenis masalah",
        hint: "Pilih yang paling dekat. Salah pilih tidak apa-apa.",
        error: "Pilih salah satu jenis masalah.",
      },
      description: {
        label: "Apa yang kamu lihat",
        hint: "Ceritakan kapan kejadiannya dan dari mana kamu mendapat alamat itu. Jangan tulis kata sandi, PIN, OTP, atau nomor kartu.",
        error: "Ceritakan apa yang kamu lihat, paling panjang 5.000 karakter.",
      },
      reporter_email: {
        label: "Email",
        hint: "Untuk mengirim nomor laporanmu, dan kalau kami perlu bertanya.",
        error:
          "Tulis alamat email yang lengkap, misalnya nama@contoh.com, atau kosongkan.",
      },
      reporter_name: {
        label: "Nama",
        hint: "Boleh nama panggilan.",
        error: "Pakai paling banyak 100 karakter, atau kosongkan.",
      },
    },
    categories: {
      phishing: "Penipuan atau halaman palsu (phishing)",
      malware: "Malware atau unduhan berbahaya",
      spam: "Spam",
      scanning: "Pemindaian atau serangan",
      proxy: "Proxy, VPN, atau tunnel",
      mining: "Mining cryptocurrency",
      illegal_content: "Konten yang melanggar hukum",
      copyright: "Pelanggaran hak cipta",
      other: "Lainnya",
    },
    trap: "Kosongkan isian ini",
    contactTitle: "Cara menghubungimu",
    contactNote:
      "Boleh dikosongkan. Kami tidak memberikan nama dan emailmu kepada pemilik aplikasi, kecuali hukum mewajibkannya.",
    checkTitle: "Pemeriksaan bot",
    checkNote:
      "Pemeriksaan ini memakai Cloudflare Turnstile, jadi Cloudflare memproses alamat IP dan data teknis browsermu.",
    checkPolicy: "Kebijakan privasi Turnstile",
    checkMissing:
      "Pemeriksaan bot tidak bisa dimuat, jadi formulir ini belum bisa dikirim. Pemblokir iklan atau jaringanmu mungkin menahannya. Kamu bisa memuat ulang halaman, tetapi salin dulu isianmu karena akan hilang. Atau kirim laporanmu lewat email ke",
    checkPending:
      "Pemeriksaan bot belum selesai. Tunggu sampai kotaknya bertanda berhasil, lalu kirim lagi. Kalau tidak kunjung selesai, kirim laporanmu lewat email ke",
    noScript: {
      title: "Formulir ini butuh JavaScript",
      text: "Pemeriksaan bot tidak berjalan tanpa JavaScript, dan tanpa itu laporanmu akan ditolak. Nyalakan JavaScript, atau kirim laporanmu lewat email ke",
    },
    draftNote:
      "Selama laporan dikirim, isianmu disimpan sementara di tab ini supaya tidak hilang kalau ada yang perlu diperbaiki.",
    submit: "Kirim laporan",
    submitting: "Mengirim…",
    tooLong: "Terlalu panjang: {length} karakter, paling banyak {max}.",
  },

  errors: {
    invalid: {
      title: "Laporanmu belum terkirim, ada isian yang perlu diperbaiki",
      text: "Periksa lagi isianmu, lalu kirim lagi. Kalau tetap ditolak, kirim laporanmu lewat email ke",
    },
    captcha: {
      title: "Laporanmu belum terkirim, pemeriksaan bot tidak lolos",
      text: "Tunggu sampai kotak pemeriksaan di atas tombol kirim bertanda berhasil, lalu kirim lagi. Kalau terus gagal, kirim laporanmu lewat email ke",
    },
    rate_limited: {
      title: "Laporanmu belum terkirim, sudah terlalu banyak percobaan",
      text: "Jumlah laporan dari satu alamat internet dibatasi per jam, dan jaringan kampus atau kantor sering memakai alamat yang sama. Coba lagi satu jam lagi. Kalau mendesak, kirim laporanmu lewat email ke",
    },
    unavailable: {
      title: "Laporanmu belum terkirim, ada gangguan di sisi kami",
      text: "Coba lagi beberapa menit lagi. Kalau mendesak, kirim laporanmu lewat email ke",
    },
  },
  restored:
    "Isianmu tadi sudah ada lagi di formulir. Jangan memuat ulang halaman ini, karena isiannya akan hilang.",
  notRestored:
    "Maaf, isianmu tadi tidak bisa dikembalikan, jadi kamu perlu menulisnya lagi.",

  email: {
    title: "Lebih suka lewat email?",
    short: "Tidak bisa atau tidak mau memakai formulir? Kirim email ke",
    text: "Kirim hal yang sama ke alamat ini. Tangkapan layar atau header email juga lebih mudah dikirim lewat sini.",
    link: "Tulis email laporan",
    subject: "Laporan penyalahgunaan",
    body: [
      "Alamat yang bermasalah:",
      "Apa yang saya lihat:",
      "Kapan dan dari mana saya mendapat alamat itu:",
    ],
  },

  guide: {
    title: "Laporan yang cepat ditangani",
    items: [
      "Alamatnya lengkap sampai bagian setelah garis miring, bukan hanya nama situsnya.",
      "Ceritanya menyebut apa yang ditiru atau diminta, misalnya “meniru halaman login bank dan meminta OTP”.",
      "Waktu kejadiannya disebut, karena halaman seperti ini sering berubah.",
    ],
    childTitle: "Konten seksual yang melibatkan anak",
    child:
      "Cukup kirim alamatnya. Jangan menyimpan, mengambil tangkapan layar, atau meneruskan gambarnya.",
    afterTitle: "Setelah kamu melapor",
    after: [
      "Kami memeriksa laporannya. Untuk yang jelas phishing, malware, atau serangan, targetnya selesai dalam 24 jam. Itu bukan jaminan, karena Sakala dikelola tim kecil.",
      "Kalau terbukti melanggar, proyeknya bisa ditangguhkan dan alamatnya berhenti bekerja.",
      "Kami tidak selalu bisa mengabari hasilnya.",
    ],
    policyLink: "Baca Kebijakan Penggunaan Wajar",
    securityTitle: "Menemukan celah keamanan di Sakala?",
    security: "Jangan pakai formulir ini. Laporkan secara privat lewat",
    securityLink: "kebijakan keamanan di GitHub",
  },

  thanks: {
    title: "Terima Kasih Sudah Melapor — Sakala",
    description: "Nomor laporan penyalahgunaan dan langkah berikutnya.",
    heading: "Terima kasih sudah melapor",
    received: "Laporanmu sudah kami terima.",
    referenceLabel: "Nomor laporan",
    keep: "Simpan nomor ini. Kalau kamu mengisi email, kami juga mengirimkannya ke sana. Kalau emailnya tidak sampai, laporanmu tetap tercatat.",
    noReference: {
      title: "Halaman ini dibuka tanpa nomor laporan",
      text: "Kalau kamu baru saja mengirim laporan dan nomornya tidak muncul, tanyakan lewat email ke",
    },
    noScript:
      "Nomor laporanmu ada di alamat halaman ini, setelah tulisan “ref=”.",
    nextTitle: "Yang terjadi berikutnya",
    next: [
      "Kami memeriksa laporannya. Untuk yang jelas phishing, malware, atau serangan, targetnya selesai dalam 24 jam, tetapi itu bukan jaminan.",
      "Kalau terbukti melanggar, proyeknya bisa ditangguhkan dan alamatnya berhenti bekerja.",
      "Kami menghubungimu hanya kalau perlu bertanya, dan hanya kalau kamu mengisi email.",
    ],
    victim: "Sempat mengisi data atau mengirim uang di sana?",
    victimLink: "Lihat yang perlu kamu urus dulu",
    addTitle: "Ada yang mau ditambahkan?",
    add: "Kirim email dan sebutkan nomor laporanmu. Alamatnya",
  },
};
