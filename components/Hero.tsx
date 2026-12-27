"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Wordmark } from "@/components/Logo";
import { MoodPicker } from "@/components/MoodPicker";
import { Scene } from "@/components/Scene";
import { MOOD_STORAGE_KEY, type Mood } from "@/lib/moods";

type Stage = "waiting" | "storm" | "settling" | "calm";

const STORM_MS = 2600;
const CALM_MS = 14000;

/**
 * Pick how your mind feels and the landscape takes that shape, then settles
 * while the sun paces a slow breath. The product's promise, as one gesture.
 */
export function Hero({ demoAction }: { demoAction: () => Promise<void> }) {
  const [mood, setMood] = useState<Mood | null>(null);
  const [stage, setStage] = useState<Stage>("waiting");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function pick(next: Mood) {
    timers.current.forEach(clearTimeout);
    timers.current = [
      setTimeout(() => setStage("settling"), STORM_MS),
      setTimeout(() => setStage("calm"), CALM_MS),
    ];
    setMood(next);
    setStage("storm");
    try {
      // Lets the chat open where this left off after signing in.
      sessionStorage.setItem(MOOD_STORAGE_KEY, next.key);
    } catch {
      // Storage blocked: the chat simply opens without it.
    }
  }

  const scene =
    stage === "waiting"
      ? { agitation: 0.44, tremor: 1.4, settle: 2 }
      : stage === "storm" && mood
        ? { agitation: mood.agitation, tremor: mood.tremor, settle: 0.4 }
        : { agitation: 0, tremor: 0.6, settle: 3.6 };

  const line = {
    waiting: "How does your mind feel right now?",
    storm: mood?.echo,
    settling: "Breathe with the sun while it settles.",
    calm: "A little quieter. Want to talk about it?",
  }[stage];

  return (
    <section className="relative isolate flex min-h-[max(100svh,43rem)] flex-col overflow-hidden [--horizon:0.655] [--sun-r:54] [--sun-x:0.78] sm:[--horizon:0.63] sm:[--sun-r:100] lg:[--sun-r:128] lg:[--sun-x:0.77]">
      <Scene {...scene} cue interactive className="-z-10" />

      <header className="px-5 py-4 sm:px-8 sm:py-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Wordmark />
          <nav aria-label="Page" className="flex items-center gap-1 sm:gap-2">
            <a href="#how" className="btn hidden hover:underline sm:inline-flex">
              How it helps
            </a>
            <a href="#safety" className="btn hidden hover:underline sm:inline-flex">
              Safety
            </a>
            <a href="#get-started" className="btn btn-line">
              Sign in
            </a>
          </nav>
        </div>
      </header>

      <div className="px-5 pt-5 sm:px-8 sm:pt-[6vh]">
        <div className="mx-auto max-w-7xl">
          <h1
            data-sharp={stage === "storm"}
            className="display sharpen max-w-[12.5em] text-[clamp(2.625rem,6.2vw,5.25rem)]"
          >
            A calm space to share what you’re feeling.
          </h1>
          <p className="mt-4 max-w-[33rem] text-[1.0625rem] leading-relaxed text-ink-2 sm:mt-6 sm:text-lg">
            An AI companion that listens without judgment, plus a community room and licensed
            therapists when you’re ready for people.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
            <a href="#get-started" className="btn btn-ink sm:min-h-12 sm:px-6">
              Get started free
            </a>
            <form action={demoAction}>
              <button type="submit" className="btn btn-line sm:min-h-12 sm:px-6">
                Try the demo
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="mt-auto px-3 pb-3 pt-36 sm:px-8 sm:pb-10">
        <div className="mx-auto w-full max-w-7xl">
          <div className="w-full rounded-[1.75rem] bg-paper p-4 sm:w-fit sm:p-5">
            <div className="mb-3 flex min-h-7 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-1">
              <p aria-live="polite" className="text-lg font-light tracking-tight">
                {line}
              </p>
              {(stage === "settling" || stage === "calm") && (
                <a
                  href="#get-started"
                  className="rise inline-flex items-center gap-1.5 font-medium text-leaf hover:underline"
                >
                  Talk about it
                  <Icon name="arrowRight" size={18} />
                </a>
              )}
            </div>
            <MoodPicker selected={mood?.key} onPick={pick} />
          </div>
        </div>
      </div>
    </section>
  );
}
