/**
 * Bentuk salinan halaman laporan penyalahgunaan, sama untuk setiap bahasa.
 * Isinya di `report-id.ts` dan `report-en.ts`. Disimpan di luar kamus utama
 * karena halamannya hanya dibangun bila formulirnya dinyalakan.
 */
import type {
  ReportCategory,
  ReportError,
  ReportField,
} from "../lib/abuse-report";
import type { Lang } from ".";
import { reportEn } from "./report-en";
import { reportId } from "./report-id";

interface Message {
  title: string;
  text: string;
}

interface FieldCopy {
  label: string;
  hint: string;
  error: string;
}

export interface ReportCopy {
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  lead: string;
  home: string;

  victim: {
    title: string;
    steps: readonly {
      label: string;
      text: string;
      link?: { label: string; href: string; after: string };
    }[];
    limit: string;
  };

  form: {
    title: string;
    optional: string;
    choose: string;
    fields: Record<ReportField, FieldCopy>;
    categories: Record<ReportCategory, string>;
    trap: string;
    contactTitle: string;
    contactNote: string;
    checkTitle: string;
    checkNote: string;
    checkPolicy: string;
    checkMissing: string;
    checkPending: string;
    noScript: Message;
    draftNote: string;
    submit: string;
    submitting: string;
    tooLong: string;
  };

  errors: Record<ReportError, Message>;
  restored: string;
  notRestored: string;

  email: {
    title: string;
    /** Satu baris di atas formulir, untuk layar yang belum menampilkan kolom
     *  samping. */
    short: string;
    text: string;
    link: string;
    subject: string;
    body: readonly string[];
  };

  guide: {
    title: string;
    items: readonly string[];
    childTitle: string;
    child: string;
    afterTitle: string;
    after: readonly string[];
    policyLink: string;
    securityTitle: string;
    security: string;
    securityLink: string;
  };

  thanks: {
    title: string;
    description: string;
    heading: string;
    received: string;
    referenceLabel: string;
    keep: string;
    noReference: Message;
    noScript: string;
    nextTitle: string;
    next: readonly string[];
    victim: string;
    victimLink: string;
    addTitle: string;
    add: string;
  };
}

const copies: Record<Lang, ReportCopy> = { id: reportId, en: reportEn };

export function useReportCopy(lang: Lang): ReportCopy {
  return copies[lang];
}
