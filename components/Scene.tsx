"use client";

import { useEffect, useRef } from "react";
import { LONG_EXHALE, type BreathPattern } from "@/lib/breath";
import { mountScene, type SceneHandle } from "@/lib/scene";

type Props = {
  /** 0 is a calm sea, 1 is sharp peaks across the full width. */
  agitation?: number;
  tremor?: number;
  /** Seconds to ease towards the current agitation. */
  settle?: number;
  pattern?: BreathPattern;
  /** `performance.now()` the breath is counted from. Defaults to mount time. */
  startedAt?: number;
  /** Spell out "Breathe in / Breathe out" on the sun. */
  cue?: boolean;
  /** Let the lines settle around the pointer. */
  interactive?: boolean;
  className?: string;
};

/**
 * The AuraAi landscape. Fills its positioned parent. Re-frame it with the
 * --horizon, --sun-x and --sun-r custom properties.
 */
export function Scene({
  agitation = 0,
  tremor = 1,
  settle = 2,
  pattern = LONG_EXHALE,
  startedAt,
  cue = false,
  interactive = false,
  className = "",
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cueRef = useRef<HTMLSpanElement>(null);
  const sceneRef = useRef<SceneHandle | null>(null);

  useEffect(() => {
    if (!rootRef.current || !canvasRef.current) return;
    const scene = mountScene({
      root: rootRef.current,
      canvas: canvasRef.current,
      cue: cueRef.current,
      interactive,
    });
    sceneRef.current = scene;
    return () => {
      scene.destroy();
      sceneRef.current = null;
    };
  }, [interactive]);

  useEffect(() => {
    sceneRef.current?.set({ agitation, tremor, settle, pattern });
  }, [agitation, tremor, settle, pattern, interactive]);

  useEffect(() => {
    if (startedAt !== undefined) sceneRef.current?.set({ startedAt });
  }, [startedAt, interactive]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className={`scene pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
      {cue && (
        <span
          ref={cueRef}
          className="absolute left-0 top-0 whitespace-nowrap text-[0.8125rem] font-medium text-on-sun opacity-0 sm:text-base"
        />
      )}
    </div>
  );
}
