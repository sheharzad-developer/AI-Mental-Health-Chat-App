"use client";

import { useState, useSyncExternalStore } from "react";
import { MoodPicker } from "@/components/MoodPicker";
import { Scene } from "@/components/Scene";
import { MOOD_STORAGE_KEY, MOODS, type Mood } from "@/lib/moods";

const subscribe = () => () => {};

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function storedMood() {
  try {
    return sessionStorage.getItem(MOOD_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** The first thing you see in a new chat: the landscape, and an easy way in. */
export function ChatWelcome({
  firstName,
  isDemo,
  leaving,
  onPick,
}: {
  firstName: string | null;
  isDemo: boolean;
  /** Fade out once the conversation has started. */
  leaving: boolean;
  onPick: (mood: Mood) => void;
}) {
  // Both depend on the visitor's device, so the server renders neutral values.
  const hello = useSyncExternalStore(subscribe, greeting, () => "Hello");
  const stored = useSyncExternalStore(subscribe, storedMood, () => null);
  const mood = MOODS.find((m) => m.key === stored);
  const [preview, setPreview] = useState<Mood | null>(null);

  const scene = preview
    ? { agitation: preview.agitation, tremor: preview.tremor, settle: 0.7 }
    : { agitation: 0.12, tremor: 0.8, settle: 2.2 };

  return (
    <div
      className={`absolute inset-0 [--horizon:0.7] [--sun-r:58] [--sun-x:0.8] transition-opacity duration-700 sm:[--horizon:0.66] sm:[--sun-r:104] sm:[--sun-x:0.84] ${
        leaving ? "pointer-events-none opacity-0" : ""
      }`}
      inert={leaving}
    >
      <Scene {...scene} cue interactive />
      <div className="relative mx-auto max-w-3xl px-5 pt-24 sm:px-8 sm:pt-[17vh]">
        <h1 className="display max-w-[11em] text-[clamp(2.25rem,5vw,3.75rem)]">
          {hello}
          {firstName && !isDemo ? `, ${firstName}` : ""}.
        </h1>
        <p className="mt-3 max-w-md text-lg font-light leading-relaxed">
          {mood
            ? `You picked “${mood.label.toLowerCase()}” a moment ago. Start there, or anywhere else.`
            : "How does your mind feel right now? Pick one, or just start typing."}
        </p>
        <div className="mt-6 max-w-xl">
          <MoodPicker
            onScene
            selected={mood?.key}
            onPick={(picked) => {
              try {
                sessionStorage.removeItem(MOOD_STORAGE_KEY);
              } catch {
                // Storage blocked: nothing was stored either.
              }
              onPick(picked);
            }}
            onPreview={setPreview}
          />
        </div>
        <p className="mt-6 max-w-md text-sm leading-relaxed text-ink-2">
          I’m not a clinician. Think of me as a steady companion for everyday feelings, not a
          substitute for professional care.
        </p>
      </div>
    </div>
  );
}
