import { id, type Dictionary } from "./id";
import { en } from "./en";

export type { Dictionary };

export const languages = {
  id: {
    label: "Bahasa Indonesia",
    short: "ID",
    htmlLang: "id",
    ogLocale: "id_ID",
  },
  en: { label: "English", short: "EN", htmlLang: "en", ogLocale: "en_US" },
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = "id";
export const locales = Object.keys(languages) as Lang[];

const dictionaries = { id, en } as const;

export function useTranslations(lang: Lang): Dictionary {
  return dictionaries[lang];
}

export function getLangFromUrl(url: URL): Lang {
  const [, maybeLang] = url.pathname.split("/");
  return maybeLang in languages ? (maybeLang as Lang) : defaultLang;
}

/**
 * Halaman yang path-nya diterjemahkan, dari path Indonesia ke path bahasa lain
 * tanpa prefix. Halaman lain memakai path yang sama di semua bahasa. Path
 * laporan ditetapkan API, yang mengembalikan pelapor ke halaman ini.
 */
const translatedPaths: Partial<Record<Lang, Record<string, string>>> = {
  en: {
    "/lapor": "/report",
    "/lapor/terima-kasih": "/report/thank-you",
  },
};

/** Strips the locale prefix so a path can be re-localized to another language. */
export function stripLocale(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  const prefix = segments[0];
  if (!prefix || !(prefix in languages) || prefix === defaultLang) {
    return `/${segments.join("/")}`;
  }
  const path = `/${segments.slice(1).join("/")}`;
  const translated = Object.entries(translatedPaths[prefix as Lang] ?? {});
  return translated.find(([, target]) => target === path)?.[0] ?? path;
}

/** Trailing slash dipertahankan agar hreflang identik dengan canonical
 *  yang dihasilkan Astro. */
export function localizePath(pathname: string, lang: Lang): string {
  const basePath = stripLocale(pathname);
  const path = translatedPaths[lang]?.[basePath] ?? basePath;
  const segments = path.split("/").filter(Boolean);
  const base = segments.length ? `/${segments.join("/")}` : "";
  const prefixed = lang === defaultLang ? base : `/${lang}${base}`;
  if (prefixed === "") return "/";
  // Endpoint berkas seperti /rss.xml tidak boleh diberi trailing slash.
  const isFile = segments.at(-1)?.includes(".") ?? false;
  return isFile ? prefixed : `${prefixed}/`;
}

/**
 * Alternate links for hreflang. Only locales that actually publish the page
 * are listed, because a silent fallback would serve the wrong language.
 */
export function getAlternates(pathname: string, available: Lang[] = locales) {
  return available.map((lang) => ({
    lang,
    htmlLang: languages[lang].htmlLang,
    path: localizePath(pathname, lang),
  }));
}
