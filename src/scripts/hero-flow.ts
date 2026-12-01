/**
 * Aliran di kisi hero: denyut cahaya yang berjalan di garis-garis kisi
 * latar, masuk ke kartu deployment selama deployment-nya diputar, lalu
 * keluar menuju tangkapan Console ketika alamatnya Live.
 *
 * Ini hiasan (canvas `aria-hidden`), bukan klaim: ia menggambarkan hal yang
 * sama dengan kartunya, yaitu source masuk ke Sakala dan aplikasi keluar.
 * Ia tidak berjalan sendiri tanpa henti. Alirannya mengikuti putaran
 * deployment (mulai, jeda, lanjut, selesai lewat event `run:*` dari
 * `home-motion.ts`), jadi tombol Jeda di kartu juga menjedanya. Setelah
 * itu canvas diam, dan hanya menyala lagi di sekitar kursor ketika
 * pengunjung menggerakkannya.
 *
 * Digambar dengan Canvas 2D bawaan browser, tanpa pustaka: isinya belasan
 * ruas garis per frame, dan bentuknya milik halaman ini sendiri. Alasannya
 * dicatat di docs/PROJECT_LANDING_BUILD.md.
 *
 * Batas: modul ini hanya dimuat bila gerak diizinkan, layar cukup lebar,
 * dan ada penunjuk halus (lihat HomeHero.astro). Loop berhenti ketika tidak
 * ada yang digambar, ketika tab tersembunyi, dan ketika hero keluar layar.
 */

/** Ukuran sel kisi `.possibility-field` di global.css. Garis kisi digambar
 *  di piksel pertama tiap sel, jadi pusat garisnya di kelipatan sel + 0,5. */
const CELL = 42;
/** Warna brand Green Teal (`--color-primary`) sebagai komponen RGB. */
const TEAL = "15 118 110";
const MAX_DPR = 2;
const SPOT_RADIUS = CELL * 3.2;
const POINTER_IDLE_MS = 700;
const SPARK_EVERY_MS = 110;
const IMPACT_MS = 420;

interface Point {
  x: number;
  y: number;
}

interface Pulse {
  /** Denyut yang tiba di kartu atau tangkapan meninggalkan kilau. */
  lands: boolean;
  route: Point[];
  /** Panjang kumulatif sampai tiap titik rute. */
  marks: number[];
  total: number;
  head: number;
  speed: number;
  tail: number;
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

type Mode = "idle" | "in" | "out";

const snap = (value: number): number => Math.round(value / CELL) * CELL + 0.5;
const between = (min: number, max: number): number =>
  min + Math.random() * (max - min);

/** Garis kisi (posisi tersnap) yang jatuh di dalam rentang. */
function lines(from: number, to: number): number[] {
  const out: number[] = [];
  for (let v = Math.ceil(from / CELL) * CELL; v <= to; v += CELL) {
    out.push(v + 0.5);
  }
  return out;
}

const pick = <T>(items: T[]): T | undefined =>
  items[Math.floor(Math.random() * items.length)];

export function mountHeroFlow(
  section: HTMLElement,
  run: HTMLElement,
  text: HTMLElement,
  shot: HTMLElement,
): void {
  const card = run.querySelector<HTMLElement>(".deploy-run-card") ?? run;
  const canvas = document.createElement("canvas");
  canvas.className = "hero-flow";
  canvas.setAttribute("aria-hidden", "true");
  section.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let boxes: { text: Box; card: Box; shot: Box } | undefined;
  const pulses: Pulse[] = [];
  const impacts: Array<Point & { at: number }> = [];
  let mode: Mode = "idle";
  let paused = false;
  let visible = true;
  let frame = 0;
  let last = 0;
  let spawnDebt = 0;
  const pointer = { x: 0, y: 0, at: -Infinity, sparkAt: 0 };

  function measure(): void {
    const origin = section.getBoundingClientRect();
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return {
        left: r.left - origin.left,
        top: r.top - origin.top,
        right: r.right - origin.left,
        bottom: r.bottom - origin.top,
      };
    };
    width = origin.width;
    /* Canvas hanya menutup bagian hero yang dilalui aliran (sampai tepi
       atas tangkapan Console), bukan seluruh tinggi bagian. */
    height = Math.min(origin.height, box(shot).top + CELL);
    canvas.style.height = `${height}px`;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    boxes = { text: box(text), card: box(card), shot: box(shot) };
  }

  function add(
    route: Point[],
    speed: number,
    tail: number,
    lands = true,
  ): void {
    const marks = [0];
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1];
      const b = route[i];
      marks.push(marks[i - 1] + Math.abs(b.x - a.x) + Math.abs(b.y - a.y));
    }
    const total = marks[marks.length - 1];
    if (total < CELL) return;
    pulses.push({ lands, route, marks, total, head: 0, speed, tail });
  }

  /** Masuk ke kartu: dari tepi kiri lewat pita di atas teks lalu turun di
   *  celah antara teks dan kartu, dari tepi kanan, atau dari atas. Rutenya
   *  tidak pernah melintas di belakang teks. */
  function spawnIn(): void {
    if (!boxes) return;
    const { text: t, card: c } = boxes;
    const rows = lines(c.top + CELL * 0.6, c.bottom - CELL * 0.6);
    const row = pick(rows);
    if (row === undefined) return;
    const roll = Math.random();
    if (roll < 0.5) {
      const bandRow = pick(lines(CELL * 0.5, t.top - CELL * 0.4));
      const gutter = pick(lines(t.right + CELL * 0.3, c.left - CELL * 0.3));
      if (bandRow !== undefined && gutter !== undefined) {
        add(
          [
            { x: -CELL, y: bandRow },
            { x: gutter, y: bandRow },
            { x: gutter, y: row },
            { x: c.left, y: row },
          ],
          between(330, 430),
          between(CELL * 3.5, CELL * 6),
        );
        return;
      }
    }
    if (roll < 0.75 && width - c.right > CELL) {
      add(
        [
          { x: width + CELL, y: row },
          { x: c.right, y: row },
        ],
        between(220, 300),
        between(CELL * 2.5, CELL * 4),
      );
      return;
    }
    const col = pick(lines(c.left + CELL * 0.5, c.right - CELL * 0.5));
    if (col === undefined) return;
    add(
      [
        { x: col, y: -CELL },
        { x: col, y: c.top },
      ],
      between(200, 280),
      between(CELL * 2, CELL * 3),
    );
  }

  /** Keluar dari sisi kiri kartu, turun di celah antara teks dan kartu,
   *  lalu mendarat di tepi atas tangkapan Console. Sebagian berbelok dulu
   *  ke kiri di pita kosong di bawah teks. Tidak ada yang lewat di belakang
   *  keterangan di bawah kartu. */
  function spawnOut(): void {
    if (!boxes) return;
    const { text: t, card: c, shot: s } = boxes;
    const row = pick(lines(c.top + CELL * 2, c.bottom - CELL * 0.6));
    const gutter = pick(lines(t.right + CELL * 0.3, c.left - CELL * 0.3));
    if (row === undefined || gutter === undefined) return;
    const route = [
      { x: c.left, y: row },
      { x: gutter, y: row },
    ];
    const band = pick(lines(t.bottom + CELL * 0.5, s.top - CELL * 0.5));
    const col = pick(lines(s.left + CELL, gutter - CELL * 2));
    if (band !== undefined && col !== undefined && Math.random() < 0.55) {
      route.push({ x: gutter, y: band }, { x: col, y: band });
      route.push({ x: col, y: s.top });
    } else {
      route.push({ x: gutter, y: s.top });
    }
    add(route, between(320, 420), between(CELL * 3, CELL * 5));
  }

  /** Percikan pendek dari persimpangan terdekat kursor. Tidak dibuat bila
   *  kursor berada di atas teks, supaya tidak ada yang lewat di belakangnya. */
  function spawnSpark(): void {
    if (!boxes) return;
    const { text: t } = boxes;
    const inText =
      pointer.x > t.left - CELL &&
      pointer.x < t.right + CELL &&
      pointer.y > t.top - CELL &&
      pointer.y < t.bottom + CELL;
    if (inText) return;
    const start = { x: snap(pointer.x), y: snap(pointer.y) };
    const first = (Math.random() < 0.5 ? -1 : 1) * CELL * between(1, 3);
    const second = (Math.random() < 0.5 ? -1 : 1) * CELL * between(1, 3);
    const horizontal = Math.random() < 0.5;
    const mid = horizontal
      ? { x: snap(start.x + first), y: start.y }
      : { x: start.x, y: snap(start.y + first) };
    const end = horizontal
      ? { x: mid.x, y: snap(mid.y + second) }
      : { x: snap(mid.x + second), y: mid.y };
    const crossesText = [mid, end].some(
      (p) =>
        p.x > t.left - 8 &&
        p.x < t.right + 8 &&
        p.y > t.top - 8 &&
        p.y < t.bottom + 8,
    );
    if (crossesText) return;
    add([start, mid, end], between(240, 320), CELL * 2, false);
  }

  function pointAt(pulse: Pulse, distance: number): Point {
    const d = Math.max(0, Math.min(pulse.total, distance));
    let i = 1;
    while (i < pulse.marks.length - 1 && pulse.marks[i] < d) i++;
    const a = pulse.route[i - 1];
    const b = pulse.route[i];
    const span = pulse.marks[i] - pulse.marks[i - 1] || 1;
    const k = (d - pulse.marks[i - 1]) / span;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  }

  /** Ruas ekor dari `from` sampai `to`, lewat titik sudut bila membelok. */
  function trace(pulse: Pulse, from: number, to: number): void {
    const a = pointAt(pulse, from);
    const b = pointAt(pulse, to);
    ctx!.moveTo(a.x, a.y);
    for (let i = 1; i < pulse.route.length - 1; i++) {
      if (pulse.marks[i] > from && pulse.marks[i] < to) {
        ctx!.lineTo(pulse.route[i].x, pulse.route[i].y);
      }
    }
    ctx!.lineTo(b.x, b.y);
  }

  function drawPulse(pulse: Pulse): void {
    const SEGMENTS = 12;
    const start = pulse.head - pulse.tail;
    /* Denyut memudar di ujung rute supaya tidak terpotong mendadak. */
    const fade = Math.min(1, (pulse.total + pulse.tail - pulse.head) / CELL);
    ctx!.lineCap = "butt";
    for (let i = 0; i < SEGMENTS; i++) {
      const from = Math.max(0, start + (pulse.tail * i) / SEGMENTS);
      const to = Math.min(
        pulse.total,
        start + (pulse.tail * (i + 1)) / SEGMENTS,
      );
      if (to <= from) continue;
      const strength = ((i + 1) / SEGMENTS) ** 1.4 * fade;
      /* Dua goresan: pendar lebar yang samar, lalu inti yang tajam. */
      ctx!.lineWidth = 7;
      ctx!.strokeStyle = `rgb(${TEAL} / ${(strength * 0.14).toFixed(3)})`;
      ctx!.beginPath();
      trace(pulse, from, to);
      ctx!.stroke();
      ctx!.lineWidth = 2;
      ctx!.strokeStyle = `rgb(${TEAL} / ${(strength * 0.9).toFixed(3)})`;
      ctx!.beginPath();
      trace(pulse, from, to);
      ctx!.stroke();
    }
    if (pulse.head <= pulse.total) {
      const head = pointAt(pulse, pulse.head);
      ctx!.fillStyle = `rgb(${TEAL} / ${(0.2 * fade).toFixed(3)})`;
      ctx!.beginPath();
      ctx!.arc(head.x, head.y, 9, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.fillStyle = `rgb(${TEAL} / ${fade.toFixed(3)})`;
      ctx!.beginPath();
      ctx!.arc(head.x, head.y, 3, 0, Math.PI * 2);
      ctx!.fill();
    }
  }

  /** Kilau singkat di titik denyut tiba (tepi kartu atau tangkapan). */
  function drawImpacts(now: number): void {
    for (let i = impacts.length - 1; i >= 0; i--) {
      const age = (now - impacts[i].at) / IMPACT_MS;
      if (age >= 1) {
        impacts.splice(i, 1);
        continue;
      }
      const { x, y } = impacts[i];
      const radius = 14 + age * 26;
      const glow = ctx!.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, `rgb(${TEAL} / ${(0.45 * (1 - age)).toFixed(3)})`);
      glow.addColorStop(1, `rgb(${TEAL} / 0)`);
      ctx!.fillStyle = glow;
      ctx!.beginPath();
      ctx!.arc(x, y, radius, 0, Math.PI * 2);
      ctx!.fill();
    }
  }

  /** Kisi di sekitar kursor menyala, lalu meredup ketika kursor diam. */
  function drawSpot(now: number): void {
    const age = now - pointer.at;
    if (age > POINTER_IDLE_MS) return;
    const strength = 1 - age / POINTER_IDLE_MS;
    const glow = ctx!.createRadialGradient(
      pointer.x,
      pointer.y,
      0,
      pointer.x,
      pointer.y,
      SPOT_RADIUS,
    );
    glow.addColorStop(0, `rgb(${TEAL} / ${(0.5 * strength).toFixed(3)})`);
    glow.addColorStop(1, `rgb(${TEAL} / 0)`);
    ctx!.strokeStyle = glow;
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    for (const x of lines(pointer.x - SPOT_RADIUS, pointer.x + SPOT_RADIUS)) {
      ctx!.moveTo(x, pointer.y - SPOT_RADIUS);
      ctx!.lineTo(x, pointer.y + SPOT_RADIUS);
    }
    for (const y of lines(pointer.y - SPOT_RADIUS, pointer.y + SPOT_RADIUS)) {
      ctx!.moveTo(pointer.x - SPOT_RADIUS, y);
      ctx!.lineTo(pointer.x + SPOT_RADIUS, y);
    }
    ctx!.stroke();
  }

  function tick(now: number): void {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx!.clearRect(0, 0, width, height);

    if (!paused) {
      if (mode !== "idle") {
        spawnDebt += dt * (mode === "in" ? 6.5 : 7);
        while (spawnDebt >= 1) {
          spawnDebt -= 1;
          if (mode === "in") spawnIn();
          else spawnOut();
        }
      }
      for (const pulse of pulses) {
        const before = pulse.head;
        pulse.head += pulse.speed * dt;
        if (pulse.lands && before < pulse.total && pulse.head >= pulse.total) {
          const end = pulse.route[pulse.route.length - 1];
          impacts.push({ x: end.x, y: end.y, at: now });
        }
      }
    }
    for (let i = pulses.length - 1; i >= 0; i--) {
      if (pulses[i].head - pulses[i].tail > pulses[i].total) {
        pulses.splice(i, 1);
      }
    }
    for (const pulse of pulses) drawPulse(pulse);
    drawImpacts(now);
    drawSpot(now);
    wake();
  }

  /** Loop hanya hidup selama ada yang digambar. */
  function wake(): void {
    if (frame || !visible || document.hidden) return;
    const pointerLive = performance.now() - pointer.at <= POINTER_IDLE_MS;
    const moving =
      !paused && (mode !== "idle" || pulses.length > 0 || impacts.length > 0);
    if (!moving && !pointerLive) {
      /* Saat dijeda, denyut yang sedang lewat tetap tergambar di tempatnya. */
      if (!paused) ctx!.clearRect(0, 0, width, height);
      return;
    }
    last = last || performance.now();
    frame = requestAnimationFrame(tick);
  }

  function resume(): void {
    last = performance.now();
    wake();
  }

  run.addEventListener("run:start", () => {
    pulses.length = 0;
    spawnDebt = 1;
    mode = "in";
    paused = false;
    measure();
    resume();
  });
  run.addEventListener("run:live", () => {
    mode = "out";
    spawnDebt = 2;
    resume();
  });
  run.addEventListener("run:done", () => {
    mode = "idle";
    paused = false;
    resume();
  });
  run.addEventListener("run:pause", () => {
    paused = true;
  });
  run.addEventListener("run:resume", () => {
    paused = false;
    resume();
  });

  section.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      const origin = section.getBoundingClientRect();
      pointer.x = event.clientX - origin.left;
      pointer.y = event.clientY - origin.top;
      pointer.at = performance.now();
      if (!paused && pointer.at - pointer.sparkAt > SPARK_EVERY_MS) {
        pointer.sparkAt = pointer.at;
        if (pulses.length < 24) spawnSpark();
      }
      resume();
    },
    { passive: true },
  );

  new ResizeObserver(() => {
    measure();
    resume();
  }).observe(section);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) resume();
  }).observe(section);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) resume();
  });

  measure();
}
