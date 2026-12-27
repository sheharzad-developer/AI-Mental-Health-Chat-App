"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { Icon } from "@/components/icons";
import { Scene } from "@/components/Scene";
import { BOX, BREATH_CUE, breathAt, LONG_EXHALE, type BreathPattern } from "@/lib/breath";

const PATTERNS = [LONG_EXHALE, BOX];

/** About a minute, rounded up to whole breaths. */
function sessionLength(p: BreathPattern) {
  const cycle = p.in + p.hold + p.out + p.rest;
  return { cycle, total: cycle * Math.ceil(60 / cycle) };
}

const describe = (p: BreathPattern) =>
  [`in ${p.in}`, p.hold && `hold ${p.hold}`, `out ${p.out}`, p.rest && `hold ${p.rest}`]
    .filter(Boolean)
    .join(", ");

export type BreathingGuideHandle = { open(): void };

/**
 * One minute of paced breathing. The landscape starts out jagged and is calm by
 * the end, and the sun shows when to breathe in and out.
 */
export function BreathingGuide({ ref }: { ref: Ref<BreathingGuideHandle> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [session, setSession] = useState<{ pattern: BreathPattern; startedAt: number } | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const begin = (pattern: BreathPattern) => {
    setElapsed(0);
    setSession({ pattern, startedAt: performance.now() });
  };

  useImperativeHandle(ref, () => ({
    open() {
      begin(LONG_EXHALE);
      dialog.current?.showModal();
    },
  }));

  useEffect(() => {
    if (!session) return;
    const id = setInterval(() => setElapsed((performance.now() - session.startedAt) / 1000), 200);
    return () => clearInterval(id);
  }, [session]);

  const pattern = session?.pattern ?? LONG_EXHALE;
  const { cycle, total } = sessionLength(pattern);
  const done = elapsed >= total;
  const progress = Math.min(1, elapsed / total);
  const breathsLeft = Math.ceil((total - elapsed) / cycle);
  const { phase } = breathAt(elapsed, pattern);

  return (
    <dialog
      ref={dialog}
      aria-label="Breathe with me"
      onClose={() => setSession(null)}
      className="m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden bg-deep text-ink"
    >
      {session && (
        <div className="relative isolate flex h-full flex-col [--horizon:0.64] [--sun-r:104] [--sun-x:0.5] sm:[--sun-r:150] [@media(max-height:44rem)]:[--sun-r:80] [@media(max-height:30rem)]:[--sun-r:62]">
          <Scene
            cue={!done}
            agitation={0.8 * Math.pow(1 - progress, 1.3)}
            tremor={0.6 + 3 * (1 - progress)}
            settle={1.4}
            pattern={pattern}
            startedAt={session.startedAt}
            className="-z-10"
          />

          <header className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-6 px-5 py-5 sm:px-8 lg:grid-cols-[1fr_minmax(0,24rem)_1fr] [@media(max-height:30rem)]:grid-cols-[auto_1fr_auto]">
            <div role="group" aria-label="Breathing pattern" className="flex flex-wrap gap-2">
              {PATTERNS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={p.id === pattern.id}
                  onClick={() => begin(p)}
                  className="btn flex-col gap-0.5 bg-paper/60 px-5 hover:bg-paper aria-pressed:bg-ink aria-pressed:text-paper"
                >
                  {p.name}
                  <span className="hidden text-[0.8125rem] font-normal opacity-80 sm:block">{describe(p)}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close"
              className="btn w-11 shrink-0 justify-self-end bg-paper/60 p-0 hover:bg-paper lg:col-start-3 [@media(max-height:30rem)]:col-start-3"
            >
              <Icon name="close" />
            </button>
            {!done && (
              <div className="col-span-2 text-center lg:col-span-1 lg:col-start-2 lg:row-start-1 [@media(max-height:30rem)]:col-span-1 [@media(max-height:30rem)]:col-start-2 [@media(max-height:30rem)]:row-start-1">
                <p className="text-xl font-light">
                  {breathsLeft === 1 ? "Last breath" : `${breathsLeft} breaths to go`}
                </p>
                <div className="mx-auto mt-3 h-1 max-w-60 overflow-hidden rounded-full bg-ink/15">
                  <div
                    className="h-full origin-left rounded-full bg-leaf transition-transform duration-200 ease-linear"
                    style={{ transform: `scaleX(${progress})` }}
                  />
                </div>
                <p className="mt-3 text-sm text-ink-2 [@media(max-height:30rem)]:hidden">
                  Go at your own depth, and stop if you feel light-headed.
                </p>
              </div>
            )}
          </header>

          {/* The spoken version of the guide, and the visible one when motion is off. */}
          <p
            aria-live="polite"
            className="display sr-only text-center text-4xl motion-reduce:not-sr-only"
          >
            {done ? "" : BREATH_CUE[phase]}
          </p>

          {done && (
            <div className="rise mx-auto mb-[max(2rem,env(safe-area-inset-bottom))] mt-auto w-[min(28rem,calc(100%-2.5rem))] rounded-[1.75rem] bg-paper p-6 text-center">
              <p className="display text-balance text-3xl">That was a minute, just for you</p>
              <p className="mt-2 leading-relaxed text-ink-2">
                Notice how your shoulders and jaw feel now, compared with before.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => dialog.current?.close()} className="btn btn-mint">
                  Back to the chat
                </button>
                <button type="button" onClick={() => begin(pattern)} className="btn btn-line">
                  Once more
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
