import {
  parseRejection,
  reportFields,
  saveDraft,
  submittedLength,
  takeDraft,
  type ReportDraft,
  type ReportField,
} from "../lib/abuse-report";

/**
 * Pelengkap formulir laporan: menampilkan alasan penolakan dari alamat,
 * mengembalikan isian, dan menahan kiriman yang pasti ditolak.
 */

declare global {
  interface Window {
    turnstile?: { reset(): void };
  }
}

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const form = document.querySelector<HTMLFormElement>("[data-report-form]");
if (form) enhance(form);

function enhance(form: HTMLFormElement): void {
  const control = (name: ReportField) =>
    form.elements.namedItem(name) as Control;
  const show = (selector: string, visible = true) => {
    const element = document.querySelector<HTMLElement>(selector);
    if (element) element.hidden = !visible;
  };

  const restored = restoreDraft();
  showRejection();
  limitLengths();
  handleSubmit();

  // Skrip Turnstile diblokir atau gagal dimuat.
  window.addEventListener("load", () => {
    if (!window.turnstile) show("[data-check-missing]");
  });

  function restoreDraft(): boolean {
    let draft: ReportDraft | null = null;
    try {
      draft = takeDraft(sessionStorage);
    } catch {
      // Penyimpanan browser dimatikan; pesannya mengatakan isian hilang.
    }
    if (!draft) return false;
    for (const name of reportFields) {
      const value = draft[name];
      if (value) control(name).value = value;
    }
    return true;
  }

  function showRejection(): void {
    const rejection = parseRejection(location.search);
    if (!rejection) return;

    const banner = document.querySelector<HTMLElement>(
      `[data-report-error="${rejection.error}"]`,
    );
    if (!banner) return;

    const list = banner.querySelector<HTMLElement>("[data-error-links]");
    for (const name of rejection.fields) {
      const message = markInvalid(name);
      const link = document.createElement("a");
      link.href = `#${name}`;
      link.textContent = message;
      link.className = "underline underline-offset-4";
      const item = document.createElement("li");
      item.append(link);
      list?.append(item);
    }
    if (list) list.hidden = rejection.fields.length === 0;

    for (const element of banner.querySelectorAll<HTMLElement>(
      "[data-restored]",
    )) {
      element.hidden = !restored;
    }
    for (const element of banner.querySelectorAll<HTMLElement>(
      "[data-not-restored]",
    )) {
      element.hidden = restored;
    }
    banner.hidden = false;
    banner.focus();

    // Memuat ulang halaman tidak menampilkan penolakan yang sudah dibaca.
    history.replaceState(history.state, "", location.pathname);
  }

  function markInvalid(name: ReportField): string {
    const field = control(name);
    const error = document.getElementById(`${name}-error`);
    if (error) error.hidden = false;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", `${name}-hint ${name}-error`);
    field.addEventListener(
      "input",
      () => {
        if (error) error.hidden = true;
        field.removeAttribute("aria-invalid");
        field.setAttribute("aria-describedby", `${name}-hint`);
      },
      { once: true },
    );
    return error?.textContent?.trim() ?? name;
  }

  /** `maxlength` memotong teks yang ditempel tanpa memberi tahu, jadi tidak
   *  dipakai: browser menahan kiriman dan menyebut kelebihannya. */
  function limitLengths(): void {
    const number = new Intl.NumberFormat(form.dataset.locale);
    for (const field of form.querySelectorAll<Control>("[data-max]")) {
      const max = Number(field.dataset.max);
      const check = () => {
        const length = submittedLength(field.value.trim());
        field.setCustomValidity(
          length > max
            ? (form.dataset.tooLong ?? "")
                .replace("{length}", number.format(length))
                .replace("{max}", number.format(max))
            : "",
        );
      };
      field.addEventListener("input", check);
      check();
    }
  }

  function handleSubmit(): void {
    const button = form.querySelector<HTMLButtonElement>("[type=submit]");
    const label = button?.textContent ?? "";

    form.addEventListener("submit", (event) => {
      const token = new FormData(form).get("cf-turnstile-response");
      if (!token) {
        event.preventDefault();
        const missing = !window.turnstile;
        show("[data-check-missing]", missing);
        show("[data-check-pending]", !missing);
        return;
      }
      show("[data-check-pending]", false);

      const draft: ReportDraft = {};
      for (const name of reportFields) draft[name] = control(name).value;
      try {
        saveDraft(sessionStorage, draft);
      } catch {
        // Tanpa penyimpanan, laporan tetap terkirim.
      }
      if (button) button.textContent = button.dataset.submitting ?? label;
    });

    // Kembali dengan tombol Back: tokennya sudah terpakai dan isiannya masih
    // ada di halaman, jadi draf di tab tidak diperlukan lagi.
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      if (button) button.textContent = label;
      window.turnstile?.reset();
      try {
        takeDraft(sessionStorage);
      } catch {
        // Tidak ada yang perlu dibersihkan.
      }
    });
  }
}
