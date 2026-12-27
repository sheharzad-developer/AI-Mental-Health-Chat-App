export type BreathPhase = "in" | "hold" | "out" | "rest";

/** Seconds spent in each part of one breath. */
export type BreathPattern = {
  id: string;
  name: string;
  in: number;
  hold: number;
  out: number;
  rest: number;
};

// The gentle default has no breath-holding, which can feel unpleasant when
// someone is already anxious.
export const LONG_EXHALE: BreathPattern = {
  id: "long-exhale",
  name: "Long exhale",
  in: 4,
  hold: 0,
  out: 6,
  rest: 0,
};

export const BOX: BreathPattern = {
  id: "box",
  name: "Box breathing",
  in: 4,
  hold: 4,
  out: 4,
  rest: 4,
};

export const BREATH_CUE: Record<BreathPhase, string> = {
  in: "Breathe in",
  hold: "Hold",
  out: "Breathe out",
  rest: "Hold",
};

const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

/** Where a breath is, `seconds` after it began. `level` runs 0 (empty) to 1 (full). */
export function breathAt(
  seconds: number,
  p: BreathPattern,
): { phase: BreathPhase; level: number; elapsed: number; left: number } {
  const cycle = p.in + p.hold + p.out + p.rest;
  let t = ((seconds % cycle) + cycle) % cycle;

  if (t < p.in) return { phase: "in", level: ease(t / p.in), elapsed: t, left: p.in - t };
  t -= p.in;
  if (t < p.hold) return { phase: "hold", level: 1, elapsed: t, left: p.hold - t };
  t -= p.hold;
  if (t < p.out) return { phase: "out", level: 1 - ease(t / p.out), elapsed: t, left: p.out - t };
  t -= p.out;
  return { phase: "rest", level: 0, elapsed: t, left: p.rest - t };
}
