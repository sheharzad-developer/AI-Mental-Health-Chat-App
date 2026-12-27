export type Mood = {
  key: string;
  label: string;
  /** Sent as the first message when the mood is picked inside the chat. */
  opener: string;
  /** Shown on the landing page while the scene reacts. */
  echo: string;
  /** How the scene looks in this mood (see lib/scene.ts). */
  agitation: number;
  tremor: number;
  /** A small pulse trace used as the mood's icon, drawn in a 44 x 20 box. */
  trace: string;
};

export const MOODS: Mood[] = [
  {
    key: "anxious",
    label: "Anxious",
    opener: "I'm feeling anxious right now.",
    echo: "Everything a little too loud.",
    agitation: 0.9,
    tremor: 7,
    trace: "M1 10l2.5-5 3 10 3-11 3 12 3-11 3 9 3-10 3 11 3-12 3 10 3-9 3 8 2.5-4",
  },
  {
    key: "overwhelmed",
    label: "Overwhelmed",
    opener: "Everything feels like too much at the moment.",
    echo: "Too many peaks at once.",
    agitation: 1,
    tremor: 3,
    trace: "M1 17l4-12 4 11 5-14 4 15 5-15 4 14 5-13 4 12 5-11 2 8",
  },
  {
    key: "low",
    label: "Low",
    opener: "I'm feeling low today.",
    echo: "Heavy is allowed here.",
    agitation: 0.3,
    tremor: 0.5,
    trace: "M1 5c7 0 8 10 16 10s12-1 26-1",
  },
  {
    key: "restless",
    label: "Can't switch off",
    opener: "I can't switch off tonight.",
    echo: "Still running after lights out.",
    agitation: 0.72,
    tremor: 4,
    trace: "M1 11h9l3-8 4 14 3-6h7l2-5 3 8 2-3h9",
  },
  {
    key: "okay",
    label: "Okay",
    opener: "I'm doing okay today, just checking in.",
    echo: "Good. Steady days count too.",
    agitation: 0.14,
    tremor: 0.8,
    trace: "M1 10c3.5-6 7-6 10.5 0s7 6 10.5 0s7-6 10.5 0s7 6 10.5 0",
  },
];

/** The mood picked on the landing page, carried through sign-in to the chat. */
export const MOOD_STORAGE_KEY = "aura:mood";
