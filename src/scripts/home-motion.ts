/**
 * Dua urutan beranda v5: putaran deployment di hero dan kartu "Deployment
 * gagal". Keduanya proses yang melewati tahap bernama, jadi keduanya
 * diputar sebagai satu garis waktu, bukan sebagai kumpulan fade-in.
 *
 * Garis waktunya memakai Motion (`motion/mini`, MIT), yang menyusun urutan
 * di atas Web Animations API bawaan browser: semua yang bergerak hanya
 * `opacity`, `transform`, dan `clip-path`, dan urutannya bisa dijeda,
 * dilanjutkan, dan diputar ulang lewat satu objek kendali. Alasan memakai
 * pustaka dan ukurannya dicatat di docs/PROJECT_LANDING_BUILD.md.
 *
 * HTML kedua artefak adalah keadaan akhirnya. Skrip ini tidak berjalan
 * tanpa `data-motion="on"`, yang hanya dipasang bila pengunjung tidak
 * meminta pengurangan gerak. Tanpa skrip ini konten tetap lengkap.
 */
import { inView } from "motion";
import { animateSequence } from "motion/mini";

type Sequence = Parameters<typeof animateSequence>[0];
type Controls = ReturnType<typeof animateSequence>;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SHOWN = [0, 1];
const HIDDEN = [1, 0];

const all = (root: Element, name: string): HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>(`[data-run="${name}"]`),
];

/**
 * Keadaan awal sebuah elemen, ditahan sampai segmen pertamanya mulai.
 * Tanpa ini Motion mengisi awal garis waktu dengan nilai CSS elemen saat
 * itu (keadaan akhir) dan nilainya merambat pelan ke segmen pertama.
 */
function hold(
  sequence: Sequence,
  el: Element | undefined,
  values: Record<string, string | number>,
): void {
  if (!el) return;
  const keyframes: Record<string, (string | number)[]> = {};
  for (const [key, value] of Object.entries(values)) {
    keyframes[key] = [value, value];
  }
  sequence.push([el, keyframes, { at: 0, duration: 0.01 }]);
}

/** Gaya inline yang ditinggalkan animasi dibuang supaya elemen kembali ke
 *  keadaan akhir yang ditulis di CSS, dan urutan bisa diputar ulang. Motion
 *  menulis nilai akhirnya setelah animasi selesai, jadi pembersihan diulang
 *  sekali di frame berikutnya. */
function settle(root: Element, controls: Controls | undefined): void {
  const clear = () =>
    root
      .querySelectorAll<HTMLElement>("[data-run]")
      .forEach((el) => el.removeAttribute("style"));
  controls?.cancel();
  clear();
  if (root.classList.contains("is-done")) requestAnimationFrame(clear);
}

/* ---------- putaran deployment (hero) ---------- */

/** Lama tiap tahap di layar, dalam detik. Perbandingannya mengikuti lama
 *  sebenarnya (build paling lama), tetapi seluruhnya dipadatkan menjadi
 *  beberapa detik. */
const STAGE_SECONDS = [0.5, 0.7, 1.5, 0.7, 0.6, 0.6];
const RUN_LEAD = 0.35;
const FLIP = 0.18;
/** Baris log muncul pada tahap yang menghasilkannya: build, deploy,
 *  pengecekan, lalu selesai. Nilainya indeks tahap dan posisi di dalam
 *  tahap itu (0 sampai 1). */
const LOG_AT: ReadonlyArray<readonly [stage: number, within: number]> = [
  [2, 0.55],
  [3, 0.3],
  [4, 0.2],
  [5, 0.9],
];

function deploySequence(root: HTMLElement): Sequence {
  const stages = all(root, "stage");
  const rail = all(root, "rail")[0];
  const logs = all(root, "log");
  const live = all(root, "live")[0];
  const bloom = all(root, "bloom")[0];
  const sequence: Sequence = [];

  const starts: number[] = [];
  let clock = RUN_LEAD;
  stages.forEach((_, index) => {
    starts.push(clock);
    clock += STAGE_SECONDS[index] ?? 0.6;
  });
  const end = clock;

  hold(sequence, rail, { transform: "scaleY(0)" });
  hold(sequence, live, { opacity: 0, transform: "translateY(0.5rem)" });
  hold(sequence, bloom, { opacity: 0, transform: "scale(0.85)" });
  for (const line of logs) hold(sequence, line, { opacity: 0 });

  stages.forEach((stage, index) => {
    const start = starts[index];
    const done = starts[index + 1] ?? end;
    const part = (name: string) => all(stage, name)[0];

    hold(sequence, part("name"), { opacity: 0.6 });
    hold(sequence, part("pending"), { opacity: 1 });
    hold(sequence, part("running"), { opacity: 0 });
    hold(sequence, part("dot-running"), { opacity: 0 });
    hold(sequence, part("done"), { opacity: 0 });
    hold(sequence, part("dot-done"), { opacity: 0, transform: "scale(0.4)" });
    sequence.push(
      [part("name"), { opacity: [0.6, 1] }, { at: start, duration: FLIP }],
      [part("pending"), { opacity: HIDDEN }, { at: start, duration: FLIP }],
      [part("running"), { opacity: SHOWN }, { at: start, duration: FLIP }],
      [part("dot-running"), { opacity: SHOWN }, { at: start, duration: FLIP }],
      [
        part("dot-running"),
        { transform: ["rotate(0turn)", "rotate(1.5turn)"] },
        { at: start, duration: done - start + FLIP, ease: "linear" },
      ],
      [part("running"), { opacity: HIDDEN }, { at: done, duration: FLIP }],
      [part("dot-running"), { opacity: HIDDEN }, { at: done, duration: FLIP }],
      [part("done"), { opacity: SHOWN }, { at: done, duration: FLIP }],
      [
        part("dot-done"),
        { opacity: SHOWN, transform: ["scale(0.4)", "scale(1)"] },
        { at: done, duration: 0.32, ease: EASE_OUT },
      ],
    );

    if (rail && index > 0) {
      const from = (index - 1) / (stages.length - 1);
      const to = index / (stages.length - 1);
      sequence.push([
        rail,
        { transform: [`scaleY(${from})`, `scaleY(${to})`] },
        { at: done - 0.1, duration: 0.3, ease: EASE_OUT },
      ]);
    }
  });

  logs.forEach((line, index) => {
    const [stage, within] = LOG_AT[index] ?? [stages.length - 1, 1];
    const from = starts[stage] ?? end;
    const to = starts[stage + 1] ?? end;
    sequence.push(
      [
        line,
        { opacity: SHOWN },
        { at: from + (to - from) * within, duration: 0.01 },
      ],
      [
        line,
        { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
        { at: "<", duration: 0.3, ease: "linear" },
      ],
    );
  });

  if (live) {
    sequence.push([
      live,
      { opacity: SHOWN, transform: ["translateY(0.5rem)", "translateY(0)"] },
      { at: end + 0.15, duration: 0.5, ease: EASE_OUT },
    ]);
  }
  if (bloom) {
    sequence.push([
      bloom,
      { opacity: SHOWN, transform: ["scale(0.85)", "scale(1)"] },
      { at: end + 0.15, duration: 0.9, ease: EASE_OUT },
    ]);
  }

  return sequence;
}

function mountDeployRun(root: HTMLElement): void {
  const toggle = root.querySelector<HTMLButtonElement>("[data-run-toggle]");
  const label = root.querySelector<HTMLElement>("[data-run-toggle-label]");
  let controls: Controls | undefined;
  let run = 0;

  function show(state: "playing" | "paused" | "done"): void {
    if (!toggle || !label) return;
    toggle.dataset.state = state;
    label.textContent =
      root.dataset[
        { playing: "labelPause", paused: "labelResume", done: "labelReplay" }[
          state
        ]
      ] ?? "";
  }

  function play(): void {
    const current = ++run;
    settle(root, controls);
    root.classList.remove("is-done");
    root.classList.add("is-running");
    show("playing");
    controls = animateSequence(deploySequence(root));
    controls.then(() => {
      /* Putaran yang dibatalkan oleh putar ulang tidak boleh menutup
         putaran penggantinya. */
      if (current !== run) return;
      root.classList.add("is-done");
      root.classList.remove("is-running");
      settle(root, controls);
      show("done");
    });
  }

  toggle?.addEventListener("click", () => {
    const state = toggle.dataset.state;
    if (state === "playing") {
      controls?.pause();
      show("paused");
    } else if (state === "paused") {
      controls?.play();
      show("playing");
    } else {
      play();
    }
  });

  /* Diputar sekali, saat kartunya benar-benar terlihat. Di layar lebar itu
     berarti saat halaman dibuka; di HP saat pengunjung menggulir ke sana. */
  const stop = inView(
    root,
    () => {
      stop();
      if (toggle) toggle.dataset.ready = "";
      play();
    },
    { amount: 0.6 },
  );
}

/* ---------- kartu "Deployment gagal" ---------- */

function failureSequence(root: HTMLElement): Sequence {
  const stages = all(root, "fail-stage");
  const failed = all(root, "fail-failed")[0];
  const sequence: Sequence = [];
  const step = 0.22;

  const starting: Array<[string, Record<string, string | number>]> = [
    ["fail-stage", { opacity: 0.3 }],
    ["fail-failed", { opacity: 0.3 }],
    ["fail-spin", { opacity: 0 }],
    ["fail-text", { opacity: 0 }],
    ["fail-mark", { opacity: 0, transform: "scale(0.3)" }],
    ["fail-ripple", { opacity: 0 }],
    ["fail-wash", { opacity: 0 }],
    ["fail-banner", { opacity: 0, transform: "translateY(-0.4rem)" }],
    ["fail-log", { opacity: 0 }],
    ["fail-explain", { opacity: 0, transform: "translateY(0.5rem)" }],
    ["fail-port", { transform: "scaleX(0)" }],
  ];
  for (const [name, values] of starting) {
    for (const el of all(root, name)) hold(sequence, el, values);
  }

  stages.forEach((stage, index) => {
    sequence.push([
      stage,
      { opacity: [0.3, 1] },
      { at: 0.2 + index * step, duration: 0.25 },
    ]);
  });
  const stall = 0.2 + stages.length * step;
  /* Tahap terakhir sempat berjalan, lalu berhenti. Jeda ini yang membuat
     kegagalannya terbaca sebagai kejadian, bukan sebagai hiasan. */
  const fail = stall + 0.9;

  if (failed) {
    sequence.push(
      [failed, { opacity: [0.3, 0.75] }, { at: stall, duration: 0.25 }],
      [failed, { opacity: [0.75, 1] }, { at: fail, duration: 0.12 }],
    );
  }
  for (const spin of all(root, "fail-spin")) {
    sequence.push(
      [spin, { opacity: SHOWN }, { at: stall, duration: 0.15 }],
      [
        spin,
        { transform: ["rotate(0turn)", "rotate(1.25turn)"] },
        { at: stall, duration: fail - stall + 0.1, ease: "linear" },
      ],
      [spin, { opacity: HIDDEN }, { at: fail, duration: 0.1 }],
    );
  }
  for (const text of all(root, "fail-text")) {
    sequence.push([text, { opacity: SHOWN }, { at: fail, duration: 0.15 }]);
  }
  for (const mark of all(root, "fail-mark")) {
    sequence.push([
      mark,
      { opacity: SHOWN, transform: ["scale(0.3)", "scale(1)"] },
      { at: fail, duration: 0.3, ease: EASE_OUT },
    ]);
  }
  for (const ripple of all(root, "fail-ripple")) {
    sequence.push([
      ripple,
      { opacity: [0, 0.7, 0], transform: ["scale(1)", "scale(3.2)"] },
      { at: fail, duration: 0.7, ease: "easeOut", times: [0, 0.08, 1] },
    ]);
  }
  for (const wash of all(root, "fail-wash")) {
    sequence.push([
      wash,
      { opacity: [0, 1, 0.35] },
      { at: fail, duration: 1.1, ease: "easeOut" },
    ]);
  }
  for (const banner of all(root, "fail-banner")) {
    sequence.push([
      banner,
      { opacity: SHOWN, transform: ["translateY(-0.4rem)", "translateY(0)"] },
      { at: fail + 0.1, duration: 0.4, ease: EASE_OUT },
    ]);
  }
  for (const line of all(root, "fail-log")) {
    sequence.push(
      [line, { opacity: SHOWN }, { at: fail + 0.45, duration: 0.01 }],
      [
        line,
        { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
        { at: "<", duration: 0.45, ease: "linear" },
      ],
    );
  }
  for (const explain of all(root, "fail-explain")) {
    sequence.push([
      explain,
      { opacity: SHOWN, transform: ["translateY(0.5rem)", "translateY(0)"] },
      { at: fail + 0.95, duration: 0.5, ease: EASE_OUT },
    ]);
  }
  all(root, "fail-port").forEach((port, index) => {
    sequence.push([
      port,
      { transform: ["scaleX(0)", "scaleX(1)"] },
      { at: fail + 1.4 + index * 0.18, duration: 0.35, ease: EASE_OUT },
    ]);
  });

  return sequence;
}

function mountFailure(root: HTMLElement): void {
  const stop = inView(
    root,
    () => {
      stop();
      root.classList.add("is-running");
      const controls = animateSequence(failureSequence(root));
      controls.then(() => {
        root.classList.add("is-done");
        root.classList.remove("is-running");
        settle(root, controls);
      });
    },
    { amount: 0.45 },
  );
}

if (document.documentElement.dataset.motion === "on") {
  document
    .querySelectorAll<HTMLElement>("[data-deploy-run]")
    .forEach(mountDeployRun);
  document
    .querySelectorAll<HTMLElement>("[data-fail-run]")
    .forEach(mountFailure);
}
