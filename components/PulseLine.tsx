"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

export type PulseMode = "idle" | "thinking" | "speaking";

export type PulseLineHandle = {
  /** Send a small pulse out from a point along the line (0 to 1). */
  beat(at: number): void;
};

// The heartbeat from the logo, as height at each position.
const TRACE: [number, number][] = [
  [-2, 0],
  [-1.3, 0],
  [-1, -0.28],
  [-0.7, 0.2],
  [-0.45, 0],
  [0, -1],
  [0.4, 0.92],
  [0.75, -0.24],
  [1.05, 0],
  [2, 0],
];

function heartbeat(d: number): number {
  if (d <= -2 || d >= 2) return 0;
  let i = 1;
  while (TRACE[i][0] < d) i++;
  const [x0, y0] = TRACE[i - 1];
  const [x1, y1] = TRACE[i];
  return y0 + ((y1 - y0) * (d - x0)) / (x1 - x0);
}

/**
 * The line between the conversation and the composer. It breathes while idle,
 * quivers as you type, carries a heartbeat while the companion thinks, and
 * ripples while it speaks. Purely decorative: every state is also in the text.
 */
export function PulseLine({ mode, ref }: { mode: PulseMode; ref?: Ref<PulseLineHandle> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef(mode);
  const beats = useRef<{ at: number; age: number }[]>([]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useImperativeHandle(ref, () => ({
    beat(at) {
      beats.current = [...beats.current.slice(-7), { at, age: 0 }];
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    const weight = { idle: 1, thinking: 0, speaking: 0 };
    let w = 0;
    let h = 0;
    let colour = "";
    let raf = 0;
    let last = performance.now();
    let t = 0;

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      colour = getComputedStyle(canvas).getPropertyValue("--mint");
    };

    const draw = (dt: number) => {
      const k = 1 - Math.exp(-dt / 0.28);
      for (const m of ["idle", "thinking", "speaking"] as const) {
        weight[m] += ((modeRef.current === m ? 1 : 0) - weight[m]) * k;
      }
      for (const beat of beats.current) beat.age += dt;
      beats.current = beats.current.filter((b) => b.age < 1.6);

      const glide = ((t * 0.3) % 1.3) - 0.15;
      const reach = Math.min(46, w * 0.06);

      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        // Taper at both ends so the line always meets the edges at rest.
        const edge = Math.pow(Math.sin((Math.PI * x) / w), 0.6) || 0;
        let y = weight.idle * Math.sin(x * 0.011 + t * 0.8) * (1.5 + 0.8 * Math.sin(t * 0.63));
        if (weight.thinking > 0.01) y += weight.thinking * 17 * heartbeat((x - glide * w) / reach);
        if (weight.speaking > 0.01) {
          y +=
            weight.speaking *
            (Math.sin(x * 0.021 - t * 3.1) * 4.4 + Math.sin(x * 0.047 - t * 4.6) * 1.8) *
            (0.55 + 0.45 * Math.sin(x * 0.006 + t * 0.9));
        }
        for (const beat of beats.current) {
          const width = 11 + beat.age * 34;
          y += 9 * Math.exp(-beat.age * 3.4) * heartbeat((x - beat.at * w) / width);
        }
        if (x === 0) ctx.moveTo(0, h / 2);
        else ctx.lineTo(x, h / 2 + y * edge);
      }
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.75;
      ctx.lineJoin = "round";
      ctx.stroke();
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      draw(dt);
      raf = requestAnimationFrame(frame);
    };

    const refresh = () => {
      cancelAnimationFrame(raf);
      layout();
      if (reduced.matches) {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = colour;
        ctx.fillRect(0, h / 2 - 0.5, w, 1);
      } else {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const sizes = new ResizeObserver(refresh);
    sizes.observe(canvas);
    dark.addEventListener("change", refresh);
    reduced.addEventListener("change", refresh);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      dark.removeEventListener("change", refresh);
      reduced.removeEventListener("change", refresh);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-14 w-full -translate-y-1/2"
    />
  );
}
