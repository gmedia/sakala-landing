import { links } from "./links";

/**
 * Formulir laporan penyalahgunaan (`/lapor` dan `/en/report`).
 *
 * Halamannya hanya dibangun bila `PUBLIC_TURNSTILE_SITE_KEY` terisi, karena
 * formulirnya tidak bisa dikirim tanpa Turnstile dan API menjawab 404 selama
 * `SAKALA_ABUSE_REPORTS_ENABLED` mati. Tanpa kunci itu halaman, sitemap, dan
 * semua tautannya tidak ada. Cara menyalakannya ada di ARCHITECTURE.md.
 */
export const turnstileSiteKey: string =
  import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? "";

export const reportFormEnabled = turnstileSiteKey !== "";

/** Path Indonesia; `localizePath` menerjemahkannya. Ditetapkan API. */
export const reportPaths = {
  form: "/lapor",
  thanks: "/lapor/terima-kasih",
} as const;

export const reportAction = new URL(
  "/api/v1/public/abuse-reports",
  import.meta.env.PUBLIC_API_URL || links.api,
).toString();

export const abuseEmail = "abuse@sakala.dev";
