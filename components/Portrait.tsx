import type { CSSProperties } from "react";
import { portraitUrl } from "@/lib/photo";

const TAU = Math.PI * 2;
const PERIOD = 200;

/** One sine across the frame, plus a spare period so it can slide. */
function wave(y: number, amp: number, phase: number): string {
  const points: string[] = [];
  for (let x = 0; x <= 400 + PERIOD; x += 10) {
    points.push(`${x} ${(y + amp * Math.sin((x / PERIOD + phase) * TAU)).toFixed(1)}`);
  }
  return `M${points.join("L")}`;
}

/**
 * The pulse line once it has settled, drawn as the surface people stand in.
 * Below the crest it takes the colour of the ground around it (`--water`).
 */
function Waterline({ phase, moving }: { phase: number; moving: boolean }) {
  return (
    <svg
      viewBox="0 0 400 48"
      preserveAspectRatio="none"
      aria-hidden
      className="absolute inset-x-0 -bottom-px h-[11%] min-h-9 w-full"
    >
      <g
        fill="none"
        stroke="var(--mint)"
        strokeWidth="2"
        style={{ "--period": PERIOD, animation: "slide 5s linear infinite" } as CSSProperties}
        className={moving ? "" : "[animation-play-state:paused] group-hover:[animation-play-state:running]"}
      >
        <path d={`${wave(12, 7, phase)}V60H0Z`} fill="var(--water, var(--paper))" stroke="none" />
        <path d={wave(12, 7, phase)} vectorEffect="non-scaling-stroke" />
        <path d={wave(25, 5, phase + 0.16)} vectorEffect="non-scaling-stroke" opacity="0.5" />
        <path d={wave(37, 4, phase + 0.32)} vectorEffect="non-scaling-stroke" opacity="0.22" />
      </g>
    </svg>
  );
}

/** A therapist's photo, standing in calm water. */
export function Portrait({
  src,
  name,
  width,
  height,
  phase = 0,
  moving = false,
  eager = false,
  className = "",
}: {
  src: string;
  name: string;
  /** Size of the frame at its largest, in CSS pixels. */
  width: number;
  height: number;
  /** Shifts the wave, so neighbours don't match. 0 to 1. */
  phase?: number;
  /** Keep the water moving. Otherwise it only moves while the group is hovered. */
  moving?: boolean;
  eager?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-[var(--water,var(--paper))] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={portraitUrl(src, width, height)}
        srcSet={`${portraitUrl(src, width, height)} 1x, ${portraitUrl(src, width * 2, height * 2)} 2x`}
        alt={name}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        className="h-[calc(100%-4px)] w-full bg-peach object-cover object-top"
      />
      <Waterline phase={phase} moving={moving} />
    </div>
  );
}

/** Small and round, for lists. */
export function PortraitDot({ src, name }: { src: string; name: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={portraitUrl(src, 112, 112)}
      alt={name}
      width={56}
      height={56}
      loading="lazy"
      className="h-14 w-14 shrink-0 rounded-full bg-peach object-cover object-top"
    />
  );
}
