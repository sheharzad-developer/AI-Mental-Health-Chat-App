"use client";

import { useState } from "react";
import { CompanionMessage, UserMessage } from "@/components/Messages";

// The first two exchanges are the reference examples from
// lib/wellness-system-prompt.ts, so this shows the behaviour the model is
// actually asked for.
const EXAMPLES = [
  {
    tab: "A few words",
    note: "Say a little and it answers like a friend texting back.",
    message: "I had a rough day",
    reply:
      "That sounds heavy. Some days just stack up and you end up carrying more than you signed up for. What part of it is sitting with you most right now?",
  },
  {
    tab: "The whole story",
    note: "Say a lot and it helps you unpack it, one piece at a time.",
    message:
      "I’m exhausted from work. My boss keeps piling things on and I haven’t had a real weekend in a month.",
    reply: `Acknowledgment:
That kind of exhaustion, the bone-deep, “I have nothing left” kind, is real and it deserves attention. Sounds like work has been pulling more from you than it’s giving back lately.

Insight:
Burnout often shows up not as one big breakdown but as small signals piling up: shorter patience, harder mornings, less interest in the things you usually enjoy.

Suggestion:
If it feels okay, try carving out ten minutes today that belong only to you. No phone, no agenda, just a warm drink or a step outside.

Follow-up:
1. What does the exhaustion feel like in your body?
2. Is one part of work draining you most, or is it the cumulative weight?`,
  },
  {
    tab: "Just some ideas",
    note: "Ask for ideas and you get a short, doable list.",
    message: "Give me three ways to wind down tonight",
    reply: `Acknowledgment:
Wanting a softer landing at the end of the day makes a lot of sense.

Suggestion:
Pick whichever feels lightest:
1. Write down tomorrow’s three worries, then close the notebook on them.
2. Take a slow ten-minute walk without headphones.
3. Turn the lights low and breathe out for a little longer than you breathe in.

Follow-up:
1. What usually keeps your evenings from feeling restful?`,
  },
];

export function ExampleChat() {
  const [active, setActive] = useState(1);
  const [played, setPlayed] = useState(0);
  const example = EXAMPLES[active];

  function show(i: number) {
    setActive(i);
    setPlayed((n) => n + 1);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <div className="lg:flex lg:flex-col lg:justify-between">
        <h2 className="display text-[clamp(2rem,4vw,3.25rem)]">It answers the way you talk</h2>
        <div role="tablist" aria-label="Example conversations" className="mt-6">
          {EXAMPLES.map(({ tab, note }, i) => (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`example-tab-${i}`}
              aria-selected={i === active}
              aria-controls="example-panel"
              onClick={() => show(i)}
              className="group block w-full border-t border-on-deep-2/25 py-4 text-left transition-colors last:border-b lg:py-5"
            >
              <span className="flex items-center gap-3 text-xl font-light tracking-tight text-on-deep-2 transition-colors group-hover:text-on-deep group-aria-selected:text-on-deep sm:text-2xl">
                <span className="h-2.5 w-2.5 rounded-full bg-on-deep-2/30 transition-colors group-aria-selected:bg-mint" />
                {tab}
              </span>
              <span className="mt-1.5 hidden pl-5.5 leading-relaxed text-on-deep-2 group-aria-selected:block">
                {note}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div
        role="tabpanel"
        id="example-panel"
        aria-labelledby={`example-tab-${active}`}
        className="flex flex-col rounded-[2rem] bg-paper p-5 text-ink sm:p-8 lg:min-h-[44rem]"
      >
        <div key={played} className="space-y-7">
          <UserMessage content={example.message} />
          <CompanionMessage content={example.reply} live={played > 0} />
        </div>
        <p className="mt-auto pt-8 text-sm text-ink-3">Example conversation</p>
      </div>
    </div>
  );
}
