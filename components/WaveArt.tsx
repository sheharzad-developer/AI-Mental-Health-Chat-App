import type { CSSProperties } from "react";

type Line = {
  /** Vertical centre of the line, in viewBox units. */
  y: number;
  amp: number;
  period: number;
  /** Seconds for the wave to move by one full period. */
  seconds: number;
  stroke: string;
  width: number;
  rider?: { x: number; r: number; fill: string };
};

const TAU = Math.PI * 2;

/** One sine, long enough to slide by a full period without showing its end. */
function sine({ y, amp, period }: Line, width: number): string {
  const points: string[] = [];
  for (let x = -8; x <= width + period + 8; x += 6) {
    points.push(`${x} ${(y + amp * Math.sin((x / period) * TAU)).toFixed(1)}`);
  }
  return `M${points.join("L")}`;
}

/**
 * Calm versions of the pulse line, each carrying people as dots. Pure SVG and
 * CSS: the wave slides sideways while its rider bobs in step with it.
 */
export function WaveArt({
  lines,
  width = 420,
  height = 260,
}: {
  lines: Line[];
  /** The drawing's own size. Match its shape to the space it fills. */
  width?: number;
  height?: number;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden
    >
      {lines.map((line, i) => (
        <path
          key={i}
          d={sine(line, width)}
          fill="none"
          stroke={line.stroke}
          strokeWidth={line.width}
          style={
            {
              "--period": line.period,
              animation: `slide ${line.seconds}s linear infinite`,
            } as CSSProperties
          }
        />
      ))}
      {lines.map((line, i) => {
        if (!line.rider) return null;
        const { x, r, fill } = line.rider;
        // Start each rider at the height its wave has at that x.
        const lead = (line.seconds * ((x / line.period) * TAU + Math.PI / 2)) / TAU;
        return (
          <circle
            key={i}
            cx={x}
            cy={line.y}
            r={r}
            fill={fill}
            style={
              {
                "--amp": line.amp,
                animation: `bob ${line.seconds / 2}s cubic-bezier(0.37, 0, 0.63, 1) ${-lead.toFixed(3)}s infinite alternate`,
              } as CSSProperties
            }
          />
        );
      })}
    </svg>
  );
}
