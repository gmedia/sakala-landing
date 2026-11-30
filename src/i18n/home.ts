/**
 * Bentuk salinan beranda v5, sama untuk setiap bahasa. Keputusannya di
 * `docs/landing/HOME_V5_AMENDMENT.md`; salinannya di `home-id.ts` dan
 * `home-en.ts`, dipasang sebagai `home` di kamus `id.ts` dan `en.ts`.
 *
 * Tipenya ditulis eksplisit, bukan diturunkan dari salinan Indonesia,
 * supaya versi Inggris wajib punya bagian yang sama persis tanpa terikat
 * pada string literalnya, dan nama ikon tetap diperiksa.
 *
 * Aturan salinannya: h1 dan judul bagian literal, satu kalimat per gagasan,
 * frasa tebal membawa arti. Status fitur sama dengan halaman Produk; fitur
 * yang masih pilot selalu berlabel pilot.
 */
import type { HomeIconName } from "../components/home/HomeIcon.astro";

type ProjectPartKey = "web" | "worker" | "schedule" | "database" | "bucket";
type ProjectPartStatus = "available" | "testing" | "building";

interface Link {
  label: string;
  href: string;
}

export interface HomeCopy {
  hero: {
    kicker: string;
    title: string;
    sub: string;
    ctaPrimary: string;
    ctaSecondary: string;
    pilot: string;
    pilotLink: string;
    shotAlt: string;
    shotCaption: string;
    /** Putaran deployment di samping judul (`DeployRun`). */
    run: {
      label: string;
      repo: string;
      branch: string;
      stages: readonly { name: string; took: string }[];
      statePending: string;
      stateRunning: string;
      stateDone: string;
      logLabel: string;
      logs: readonly string[];
      live: string;
      url: string;
      total: string;
      caption: string;
      pause: string;
      resume: string;
      replay: string;
    };
  };

  steps: {
    title: string;
    items: readonly { title: string; text: string }[];
    guide: string;
    shotAlt: string;
    shotCaption: string;
  };

  project: {
    title: string;
    lead: string;
    diagramLabel: string;
    groups: { address: string; processes: string; data: string };
    address: string;
    nodes: readonly {
      key: ProjectPartKey;
      name: string;
      detail: string;
      status: ProjectPartStatus;
      statusLabel: string;
    }[];
    diagramCaption: string;
    shotAlt: string;
    shotCaption: string;
    alsoTitle: string;
    also: readonly { icon: HomeIconName; label: string }[];
    more: string;
  };

  failure: {
    title: string;
    lead: string;
    guide: string;
    /** Kartu "Deployment gagal" (`ClarityArtifact`). */
    card: {
      bannerTitle: string;
      bannerSub: string;
      stages: readonly {
        name: string;
        time: string;
        state: "done" | "failed";
      }[];
      stateDone: string;
      stateFailed: string;
      explainLabel: string;
      explainTitle: string;
      checkLabel: string;
      checks: readonly string[];
      logLabel: string;
      logs: readonly { t: string; m: string; error: boolean }[];
      note: string;
    };
  };

  open: {
    title: string;
    /** `href` berupa path situs, atau `"github"` untuk organisasi GitHub. */
    facts: readonly {
      icon: HomeIconName;
      label: string;
      value: string;
      href: string;
    }[];
    latestTitle: string;
    latestAll: string;
    rss: string;
  };

  faq: {
    title: string;
    items: readonly { q: string; a: string; link: Link }[];
  };

  closing: {
    title: string;
    lead: string;
    cta: string;
    examples: string;
  };
}
