"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Releases a reply word by word at an even pace. Models stream in uneven
 * bursts; this turns that into something closer to being spoken to, and speeds
 * up when it falls behind so it never lags far.
 *
 * `live` is read once, on mount: messages loaded from history appear whole.
 */
export function useReveal(
  text: string,
  { live, complete, onSettled }: { live: boolean; complete: boolean; onSettled?: () => void },
): { visible: string; settled: boolean } {
  const [animated] = useState(live);
  const [shown, setShown] = useState(0);
  const [settled, setSettled] = useState(!live);
  const latest = useRef({ text, complete, onSettled });

  useEffect(() => {
    latest.current = { text, complete, onSettled };
  });

  useEffect(() => {
    if (!animated) return;
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let position = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const { text, complete, onSettled } = latest.current;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;

      const behind = text.length - position;
      position = instant ? text.length : Math.min(text.length, position + (60 + behind * 1.7) * dt);

      let cut = Math.floor(position);
      if (cut < text.length) while (cut > 0 && !/\s/.test(text[cut - 1])) cut--;
      setShown((current) => Math.max(current, cut));

      if (complete && position >= text.length) {
        setSettled(true);
        onSettled?.();
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animated]);

  return { visible: animated ? text.slice(0, shown) : text, settled };
}
