/**
 * Aturan formulir laporan yang tidak menyentuh DOM. Kontraknya
 * `docs/ABUSE.md` di sakala-api.
 */

export const reportCategories = [
  "phishing",
  "malware",
  "spam",
  "scanning",
  "proxy",
  "mining",
  "illegal_content",
  "copyright",
  "other",
] as const;
export type ReportCategory = (typeof reportCategories)[number];

/** Isian yang ditulis pelapor. Token Turnstile dan jebakan bot tidak termasuk. */
export const reportFields = [
  "target_url",
  "category",
  "description",
  "reporter_email",
  "reporter_name",
] as const;
export type ReportField = (typeof reportFields)[number];

export const reportLimits = {
  target_url: 2048,
  description: 5000,
  reporter_email: 254,
  reporter_name: 100,
} as const;

export const reportErrors = [
  "invalid",
  "captcha",
  "rate_limited",
  "unavailable",
] as const;
export type ReportError = (typeof reportErrors)[number];

export interface ReportRejection {
  error: ReportError;
  /** Hanya nama yang dikenal, jadi isi alamat tidak pernah ikut tampil. */
  fields: ReportField[];
}

/** Membaca `?error=…&fields=…` dari API. `null` bila tidak ada penolakan. */
export function parseRejection(search: string): ReportRejection | null {
  const params = new URLSearchParams(search);
  const code = params.get("error");
  if (!code) return null;
  const named = (params.get("fields") ?? "").split(",");
  return {
    // Kode yang belum dikenal halaman ini diperlakukan sebagai gangguan.
    error: reportErrors.find((known) => known === code) ?? "unavailable",
    fields:
      code === "invalid" ? reportFields.filter((f) => named.includes(f)) : [],
  };
}

/** Nomor laporan dari `?ref=…`, atau `null` bila bentuknya bukan nomor. */
export function parseReference(search: string): string | null {
  const reference = new URLSearchParams(search).get("ref") ?? "";
  return /^LP-[0-9A-Z]{6,20}$/.test(reference) ? reference : null;
}

/**
 * Panjang teks seperti yang diterima server: browser mengirim setiap baris
 * baru sebagai CRLF, dan server menghitung karakter, bukan unit UTF-16.
 */
export function submittedLength(value: string): number {
  return Array.from(value.replace(/\r\n|\r|\n/g, "\r\n")).length;
}

/**
 * Isian disimpan di tab browser hanya sejak tombol kirim ditekan sampai
 * halaman jawabannya terbuka, supaya laporan yang ditolak tidak perlu diketik
 * ulang. Isinya tidak pernah masuk ke alamat halaman.
 */
const draftKey = "sakala:laporan";

export type ReportDraft = Partial<Record<ReportField, string>>;

export function saveDraft(storage: Storage, draft: ReportDraft): void {
  storage.setItem(draftKey, JSON.stringify(draft));
}

/** Mengambil draf sekaligus menghapusnya. */
export function takeDraft(storage: Storage): ReportDraft | null {
  const stored = storage.getItem(draftKey);
  storage.removeItem(draftKey);
  if (!stored) return null;
  try {
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null) return null;
    const entries = Object.entries(parsed).filter(
      ([name, value]) =>
        typeof value === "string" &&
        value !== "" &&
        reportFields.some((field) => field === name),
    );
    return entries.length > 0
      ? (Object.fromEntries(entries) as ReportDraft)
      : null;
  } catch {
    return null;
  }
}
