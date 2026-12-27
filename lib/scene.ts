import { BREATH_CUE, breathAt, LONG_EXHALE, type BreathPattern } from "@/lib/breath";

/**
 * The AuraAi landscape: the pulse line from the logo, repeated into the
 * distance. Agitated, it reads as sharp peaks. As it settles it turns into a
 * calm sea. The sun rises on the in-breath and sinks on the out-breath, so the
 * picture doubles as a breathing guide.
 *
 * Plain 2D canvas, no dependencies. Colours and composition come from CSS
 * custom properties on the root element (see globals.css), so the scene follows
 * the theme and can be re-framed per breakpoint with utility classes.
 */
export type SceneTarget = {
  /** 0 is a calm sea, 1 is sharp peaks across the full width. */
  agitation: number;
  /** How fast the peaks shiver. */
  tremor: number;
  /** Time constant, in seconds, for easing towards this state. */
  settle: number;
  /** The rhythm the sun follows. */
  pattern: BreathPattern;
  /** `performance.now()` timestamp the breath is counted from. */
  startedAt: number;
};

export type SceneHandle = {
  set(next: Partial<SceneTarget>): void;
  destroy(): void;
};

type Row = {
  y: number;
  jag: number;
  swell: number;
  knot: number;
  width: number;
  alpha: number;
  fill: string;
  floor: number;
};

type Rgb = [number, number, number];

const PAD = 24;
const TABLE = 2048;

// Pulse trace: mostly small steps, with an occasional tall spike.
const PEAKS = (() => {
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const table = new Float32Array(TABLE);
  for (let i = 0; i < TABLE; i++) {
    const tall = next() > 0.7;
    table[i] = tall
      ? (next() < 0.78 ? 1 : -0.55) * (0.35 + next() * 0.65)
      : (next() - 0.35) * 0.3;
  }
  return table;
})();

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const mix = (a: Rgb, b: Rgb, t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(" ")})`;

export function mountScene({
  root,
  canvas,
  cue,
  interactive,
}: {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  /** Optional element that rides on the sun and spells out the breath. */
  cue: HTMLElement | null;
  /** Whether the lines settle around the pointer. */
  interactive: boolean;
}): SceneHandle {
  const context = canvas.getContext("2d");
  if (!context) return { set() {}, destroy() {} };
  const ctx = context;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const dark = window.matchMedia("(prefers-color-scheme: dark)");

  const target: SceneTarget = {
    agitation: 0,
    tremor: 1,
    settle: 2,
    pattern: LONG_EXHALE,
    startedAt: performance.now(),
  };
  const live = { agitation: -1, tremor: 1 };
  const pointer = { x: 0, y: 0, pull: 0, active: false };

  let w = 0;
  let h = 0;
  let horizon = 0;
  let sunX = 0;
  let sunR = 0;
  let rows: Row[] = [];
  let sky: CanvasGradient | string = "#000";
  let crest: CanvasGradient | string = "#fff";
  let sunTop = "";
  let sunBottom = "";
  let glow: Rgb = [255, 160, 120];

  let maxDpr = 2;
  let raf = 0;
  let visible = true;
  let last = 0;
  let slowFrames = 0;
  let clock = 0;
  let shiver = 0;
  let drift = 0;

  const xs = new Float32Array(1024);
  const ys = new Float32Array(1024);

  function layout() {
    const rect = root.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    if (!w || !h) return;

    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const css = getComputedStyle(root);
    const number = (name: string, fallback: number) => {
      const value = parseFloat(css.getPropertyValue(name));
      return Number.isFinite(value) ? value : fallback;
    };
    // Let the canvas normalise whatever notation the stylesheet ends up with.
    const colour = (name: string): Rgb => {
      ctx.fillStyle = "#000";
      ctx.fillStyle = css.getPropertyValue(name).trim();
      const hex = String(ctx.fillStyle);
      return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
    };
    const solid = (name: string) => mix(colour(name), [0, 0, 0], 0);

    horizon = h * number("--horizon", 0.58);
    sunX = w * number("--sun-x", 0.74);
    sunR = number("--sun-r", 110);

    const skyFill = ctx.createLinearGradient(0, 0, 0, horizon * 1.06);
    skyFill.addColorStop(0, solid("--sky-a"));
    skyFill.addColorStop(0.62, solid("--sky-b"));
    skyFill.addColorStop(1, solid("--sky-c"));
    sky = skyFill;

    sunTop = solid("--sun-a");
    sunBottom = solid("--sun-b");
    glow = colour("--sun-glow");

    const crestFill = ctx.createLinearGradient(0, 0, w, 0);
    const at = clamp01(sunX / w);
    crestFill.addColorStop(0, solid("--crest-a"));
    crestFill.addColorStop(at * 0.62, solid("--crest-b"));
    crestFill.addColorStop(at * 0.84, solid("--crest-c"));
    crestFill.addColorStop(at, sunTop);
    crestFill.addColorStop(Math.min(1, at + (1 - at) * 0.62), solid("--crest-c"));
    crest = crestFill;

    const far = colour("--sea-a");
    const mid = colour("--sea-b");
    const near = colour("--sea-c");
    const sea = h - horizon;
    const count = Math.round(Math.max(12, Math.min(38, sea / 9.5)));
    const knot = w < 700 ? 11 : 15;

    rows = Array.from({ length: count }, (_, i) => {
      const z = i / (count - 1);
      const tone = Math.pow(z, 0.8);
      return {
        y: horizon + sea * 1.07 * Math.pow(z, 1.55),
        jag: sea * (0.027 + 0.4 * Math.pow(z, 1.1)),
        swell: sea * (0.014 + 0.135 * z),
        knot: knot * (0.75 + 0.5 * z),
        width: 0.7 + 1.1 * z,
        alpha: 0.2 + 0.7 * tone,
        fill: tone < 0.5 ? mix(far, mid, tone * 2) : mix(mid, near, tone * 2 - 1),
        floor: 0,
      };
    });
    // Each band only needs filling down to where the next one certainly covers
    // it, which keeps overdraw low on phones.
    rows.forEach((row, i) => {
      const next = rows[i + 1];
      row.floor = next ? Math.min(h + PAD, next.y + next.jag * 0.6 + next.swell * 1.3 + 4) : h + PAD;
    });
  }

  function draw() {
    if (!w || !h) return;
    const still = reduced.matches;
    const breath = breathAt((performance.now() - target.startedAt) / 1000, target.pattern);
    const level = still ? 0.85 : breath.level;
    const sunY = horizon + sunR * (0.3 - 1.36 * level);

    ctx.globalAlpha = 1;
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.6, sunX, sunY, sunR * 4.4);
    halo.addColorStop(0, `rgb(${glow.join(" ")} / 0.42)`);
    halo.addColorStop(0.36, `rgb(${glow.join(" ")} / 0.13)`);
    halo.addColorStop(1, `rgb(${glow.join(" ")} / 0)`);
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, horizon + 8);

    const disc = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
    disc.addColorStop(0, sunTop);
    disc.addColorStop(1, sunBottom);
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // The storm covers more of the width as agitation rises, and withdraws to
    // the left edge as it falls.
    const a = clamp01(live.agitation);
    const reach = w * (0.05 + 1.25 * a);
    const gain = Math.min(1, 0.25 + 0.9 * a) * smooth(clamp01(a / 0.08));

    ctx.lineJoin = "miter";
    ctx.miterLimit = 3;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const z = i / (rows.length - 1);
      const shift = drift * (0.4 + 0.6 * z);
      const near = pointer.pull * Math.exp(-((row.y - pointer.y) ** 2) / 26000);
      const p1 = i * 0.33 + clock * 0.2;
      const p2 = clock * 0.15 - i * 0.21;
      const p3 = i * 0.12 + clock * 0.08;
      const firstKnot = Math.floor((-PAD - shift) / row.knot);
      const lastKnot = Math.ceil((w + PAD - shift) / row.knot);

      let n = 0;
      let before = 0;
      for (let k = firstKnot; k <= lastKnot && n < 1022; k++) {
        const peak =
          PEAKS[(k + i * 91) & (TABLE - 1)] * (0.72 + 0.28 * Math.sin(shiver + k * 2.399 + i));
        // A vertex on every knot keeps the peaks sharp, plus one between knots
        // so the calm swell stays curved.
        for (let half = k === firstKnot ? 1 : 0; half < 2; half++) {
          const x = (k - (half ? 0 : 0.5)) * row.knot + shift;
          const v = half ? peak : (before + peak) / 2;
          let e = smooth(clamp01(1 - x / reach)) * gain;
          if (near > 0.01) e *= 1 - 0.92 * near * Math.exp(-((x - pointer.x) ** 2) / 42000);
          const swell =
            Math.sin(x * 0.0036 + p1) * 0.55 +
            Math.sin(x * 0.0079 + p2) * 0.22 +
            Math.sin(x * 0.0015 + p3) * 0.5;
          xs[n] = x;
          ys[n] = row.y - swell * row.swell * (1 - 0.4 * e) - v * row.jag * e;
          n++;
        }
        before = peak;
      }

      ctx.beginPath();
      ctx.moveTo(xs[0], ys[0]);
      for (let j = 1; j < n; j++) ctx.lineTo(xs[j], ys[j]);
      ctx.lineTo(w + PAD * 2, row.floor);
      ctx.lineTo(-PAD * 2, row.floor);
      ctx.closePath();
      ctx.globalAlpha = 1;
      ctx.fillStyle = row.fill;
      ctx.fill();
      ctx.globalAlpha = row.alpha;
      ctx.lineWidth = row.width;
      ctx.strokeStyle = crest;
      ctx.stroke();

      // Sunlight on the water, widening towards the viewer.
      const spread = sunR * (0.5 + 1.15 * z);
      ctx.beginPath();
      for (let j = 1; j < n; j++) {
        const off = Math.abs(xs[j] - sunX) / spread;
        if (off > 1) continue;
        if (Math.sin(xs[j] * 0.043 + i * 2.1 + clock * 0.7) < off * 1.5 - 0.35) continue;
        ctx.moveTo(xs[j - 1], ys[j - 1]);
        ctx.lineTo(xs[j], ys[j]);
      }
      ctx.globalAlpha = 0.35 + 0.55 * z;
      ctx.lineWidth = row.width * 1.7;
      ctx.strokeStyle = sunTop;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (cue) {
      const top = sunY - sunR;
      const middle = (top + Math.min(horizon, sunY + sunR)) / 2;
      cue.style.transform = `translate(${sunX}px, ${middle}px) translate(-50%, -50%)`;
      cue.style.opacity = still
        ? "0"
        : String(clamp01(Math.min(breath.elapsed / 0.7, breath.left / 0.5)));
      const words = BREATH_CUE[breath.phase];
      if (cue.textContent !== words) cue.textContent = words;
    }
  }

  function frame(now: number) {
    const gap = now - last;
    const dt = Math.min(0.05, gap / 1000);
    last = now;

    const k = 1 - Math.exp(-dt / Math.max(0.05, target.settle));
    live.agitation += (target.agitation - live.agitation) * k;
    live.tremor += (target.tremor - live.tremor) * k;
    pointer.pull += ((pointer.active ? 1 : 0) - pointer.pull) * (1 - Math.exp(-dt / 0.45));

    // Accumulated rather than derived from the time, so a change of speed never
    // makes the picture jump.
    clock += dt;
    shiver += dt * live.tremor;
    drift += dt * (3 + 4 * live.tremor);

    draw();

    // Trade resolution for smoothness on slower devices.
    slowFrames = gap > 26 && gap < 200 ? slowFrames + 1 : Math.max(0, slowFrames - 0.5);
    if (slowFrames > 40 && maxDpr > 1) {
      maxDpr = maxDpr > 1.5 ? 1.5 : 1;
      slowFrames = 0;
      layout();
    }
    raf = requestAnimationFrame(frame);
  }

  function refresh() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (reduced.matches) {
      live.agitation = target.agitation;
      live.tremor = target.tremor;
      draw();
    } else if (visible) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  const relayout = () => {
    layout();
    if (!raf) draw();
  };

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const rect = root.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = pointer.y > horizon && pointer.y < h && pointer.x > 0 && pointer.x < w;
  };

  const sizes = new ResizeObserver(relayout);
  sizes.observe(root);
  const views = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  views.observe(root);
  dark.addEventListener("change", relayout);
  reduced.addEventListener("change", refresh);
  if (interactive) window.addEventListener("pointermove", onPointer, { passive: true });

  layout();

  return {
    set(next) {
      Object.assign(target, next);
      if (live.agitation < 0) {
        // First state: start there instead of easing in from nothing.
        live.agitation = target.agitation;
        live.tremor = target.tremor;
        draw();
      } else if (reduced.matches) {
        refresh();
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      views.disconnect();
      dark.removeEventListener("change", relayout);
      reduced.removeEventListener("change", refresh);
      window.removeEventListener("pointermove", onPointer);
    },
  };
}
