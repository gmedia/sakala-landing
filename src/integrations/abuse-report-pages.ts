import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import type { AstroIntegration } from "astro";
import { loadEnv } from "vite";

const routes = [
  { pattern: "/lapor", page: "lapor", turnstile: true },
  { pattern: "/en/report", page: "report", turnstile: true },
  { pattern: "/lapor/terima-kasih", page: "terima-kasih", turnstile: false },
  { pattern: "/en/report/thank-you", page: "thank-you", turnstile: false },
];

const turnstileOrigin = "https://challenges.cloudflare.com";
const siteKeyShape = /^[0-9]x[0-9A-Za-z_-]{20,}$/;

/** Kebijakan untuk satu halaman jadi. Skrip inline diizinkan lewat hash-nya. */
function contentSecurityPolicy(html: string, turnstile: boolean): string {
  const hashes = [
    ...html.matchAll(/<script(?<attrs>[^>]*)>(?<code>.*?)<\/script[^>]*>/gis),
  ]
    .filter(({ groups }) => groups?.code && !groups.attrs.includes("ld+json"))
    .map(({ groups }) => {
      const digest = createHash("sha256").update(groups!.code).digest("base64");
      return `'sha256-${digest}'`;
    });
  const formOrigin = html.match(/<form[^>]*\saction="(https?:\/\/[^/"]+)/)?.[1];
  const challenge = turnstile ? [turnstileOrigin] : [];

  return [
    ["default-src", "'self'"],
    ["script-src", "'self'", ...new Set(hashes), ...challenge],
    ["style-src", "'self'", "'unsafe-inline'"],
    ["frame-src", ...(turnstile ? challenge : ["'none'"])],
    // 'self' perlu karena browser juga memeriksa redirect 303 dari API.
    ["form-action", "'self'", ...(formOrigin ? [formOrigin] : [])],
    ["base-uri", "'none'"],
    ["object-src", "'none'"],
  ]
    .map((directive) => directive.join(" "))
    .join("; ");
}

/**
 * Menambahkan halaman laporan penyalahgunaan hanya bila site key Turnstile
 * terisi, dan memasang Content Security Policy di halaman itu saja. Lihat
 * `src/data/abuse-report.ts`.
 */
export function abuseReportPages(): AstroIntegration {
  let enabled = false;

  return {
    name: "sakala:abuse-report-pages",
    hooks: {
      "astro:config:setup": ({ command, injectRoute }) => {
        const mode = command === "dev" ? "development" : "production";
        const env = loadEnv(mode, process.cwd(), "PUBLIC_");
        const siteKey = env.PUBLIC_TURNSTILE_SITE_KEY ?? "";
        if (siteKey === "") return;
        if (!siteKeyShape.test(siteKey)) {
          throw new Error(
            "PUBLIC_TURNSTILE_SITE_KEY bukan site key Turnstile. Kosongkan untuk membangun situs tanpa halaman laporan.",
          );
        }
        enabled = true;
        for (const { pattern, page } of routes) {
          injectRoute({ pattern, entrypoint: `./src/report/${page}.astro` });
        }
      },
      "astro:build:done": async ({ dir }) => {
        if (!enabled) return;
        for (const { pattern, turnstile } of routes) {
          const file = new URL(`.${pattern}/index.html`, dir);
          const html = await readFile(file, "utf8");
          const policy = contentSecurityPolicy(html, turnstile);
          const charset = /<meta charset="UTF-8"\s*\/?>/i;
          if (!charset.test(html)) {
            throw new Error(`Tidak ada <meta charset> di ${pattern}.`);
          }
          await writeFile(
            file,
            html.replace(
              charset,
              (tag) =>
                `${tag}<meta http-equiv="Content-Security-Policy" content="${policy}">`,
            ),
          );
        }
      },
    },
  };
}
