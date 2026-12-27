"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { sendMessage } from "@/app/community/actions";
import { Composer, type ComposerHandle } from "@/components/Composer";
import { CrisisActions, CrisisHelpButton } from "@/components/CrisisHelp";
import { Icon } from "@/components/icons";
import { WaveArt } from "@/components/WaveArt";
import type { RoomMessage } from "@/lib/community";
import { mayIndicateAcuteRisk } from "@/lib/crisis";
import { exactDayLabel, groupByDay } from "@/lib/dates";
import { usePolling, type Connection } from "@/lib/use-polling";

type Props = {
  initialMessages: RoomMessage[];
  /** Made-up messages that show demo visitors what the room looks like in use. */
  samples: { name: string; text: string }[];
  /** Server time, so day headings match between server and first client render. */
  now: string;
};

const CONNECTION: Record<Connection, string> = {
  connecting: "Connecting…",
  live: "Live",
  offline: "Can’t reach the room. Trying again…",
};

const subscribe = () => () => {};

export function CommunityRoom({ initialMessages, samples, now }: Props) {
  const [messages, setMessages] = useState(initialMessages);
  const [error, setError] = useState<string | null>(null);
  const [offerHelp, setOfferHelp] = useState(false);
  const [unseen, setUnseen] = useState(false);
  // Days are counted in UTC until hydration, then in the visitor's own zone.
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);

  const composer = useRef<ComposerHandle>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const atEnd = useRef(true);
  const opened = useRef(false);
  const known = useRef(new Set(initialMessages.map((m) => m.id)));
  const newest = useRef(initialMessages[initialMessages.length - 1]?.created_at ?? "");

  /** The same message can arrive twice: from sending it, and from checking for news. */
  const receive = useCallback((incoming: RoomMessage[]) => {
    const fresh = incoming.filter((m) => !known.current.has(m.id));
    if (fresh.length === 0) return;
    for (const message of fresh) {
      known.current.add(message.id);
      if (message.created_at > newest.current) newest.current = message.created_at;
    }
    setMessages((all) =>
      [...all, ...fresh].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)),
    );
    if (!atEnd.current) setUnseen(true);
  }, []);

  const checkForNews = useCallback(async () => {
    const since = encodeURIComponent(newest.current);
    const res = await fetch(`/api/community?since=${since}`, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`The room answered with ${res.status}`);
    receive(await res.json());
  }, [receive]);

  const connection = usePolling(checkForNews);

  // Stay with the newest message, unless the reader has scrolled up. Counting days in
  // the visitor's own zone can add a heading, so the room is only open after that.
  useEffect(() => {
    const box = scroller.current;
    if (!box || !atEnd.current) return;
    box.scrollTo({ top: box.scrollHeight, behavior: opened.current ? "smooth" : "auto" });
    opened.current = hydrated;
  }, [messages, hydrated]);

  function onScroll() {
    const box = scroller.current;
    if (!box) return;
    atEnd.current = box.scrollHeight - box.clientHeight - box.scrollTop < 80;
    if (atEnd.current) setUnseen(false);
  }

  function goToEnd() {
    atEnd.current = true;
    setUnseen(false);
    const box = scroller.current;
    box?.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }

  async function send(content: string) {
    setError(null);
    atEnd.current = true;
    // The room can't promise an answer, so point to people who can.
    if (mayIndicateAcuteRisk(content)) setOfferHelp(true);
    const result = await sendMessage(content).catch(() => ({
      error: "Your message wasn’t sent. Check your connection and try again.",
    }));
    if ("error" in result) {
      setError(result.error);
      composer.current?.restore(content);
    } else {
      receive([result.message]);
    }
  }

  // Past midnight, the newest message is a better "today" than the page load.
  const latest = messages[messages.length - 1]?.created_at;
  const today = latest && Date.parse(latest) > Date.parse(now) ? latest : now;
  const days = groupByDay(messages, (m) => m.created_at, today, hydrated, exactDayLabel);

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <div className="relative isolate shrink-0 overflow-hidden bg-peach text-on-peach">
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 -z-10 hidden w-[62%] [mask-image:linear-gradient(90deg,transparent,black_38%)] md:block"
        >
          <WaveArt
            width={890}
            height={140}
            lines={[
              { y: 36, amp: 9, period: 250, seconds: 8, stroke: "var(--sun-b)", width: 1.75, rider: { x: 470, r: 8, fill: "var(--mint)" } },
              { y: 70, amp: 11, period: 310, seconds: 9.5, stroke: "var(--sun-b)", width: 1.75, rider: { x: 600, r: 8, fill: "var(--sun-b)" } },
              { y: 104, amp: 9, period: 280, seconds: 8.8, stroke: "var(--sun-b)", width: 1.75, rider: { x: 390, r: 8, fill: "var(--on-peach)" } },
            ]}
          />
        </div>
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-5 py-4 sm:px-8 sm:py-7">
          <h1 className="display text-[clamp(1.25rem,5.6vw,1.75rem)] sm:text-[2.75rem]">
            Community room
          </h1>
          <CrisisHelpButton className="bg-on-peach text-peach hover:opacity-90 sm:row-span-2" />
          <p className="col-span-2 text-[0.9375rem] leading-snug text-on-peach-2 sm:col-span-1 sm:text-lg">
            Be kind. There are real people on the other side.
          </p>
        </div>
      </div>

      <div
        ref={scroller}
        onScroll={onScroll}
        role="log"
        aria-label="Messages"
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none"
      >
        <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-end px-5 py-6 sm:px-8">
          {samples.length > 0 && (
            <section aria-label="Sample messages">
              <h2 className="py-4 text-center text-sm text-ink-3">
                Sample messages, to show the room in use
              </h2>
              <ul className="space-y-6">
                {samples.map(({ name, text }, i) => (
                  <Run key={i} name={name} messages={[{ id: "sample", content: text }]} />
                ))}
              </ul>
            </section>
          )}
          {messages.length === 0 && samples.length === 0 && (
            <p className="my-auto text-center text-lg font-light text-ink-2">
              It’s quiet in here. A small win or a hard evening is a good place to start.
            </p>
          )}
          {days.map((day) => (
            <section key={day.label} aria-label={day.label} className="not-first:mt-4">
              <h2 className="py-4 text-center text-sm text-ink-3">{day.label}</h2>
              <ul className="space-y-6">
                {toRuns(day.items).map(({ name, mine, messages: said }) => (
                  <Run
                    key={said[0].id}
                    name={name}
                    mine={mine}
                    time={hydrated ? timeOf(said[0].created_at) : ""}
                    messages={said}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {/* On phones the tab bar covers the last 4rem of the screen. */}
      <div className="relative shrink-0 px-3 pb-[calc(4.75rem+env(safe-area-inset-bottom))] pt-2 sm:px-5 md:pb-5">
        {unseen && (
          <button
            type="button"
            onClick={goToEnd}
            className="btn btn-ink rise absolute -top-14 left-1/2 -translate-x-1/2"
          >
            New messages
            <Icon name="arrowDown" size={18} />
          </button>
        )}
        <div className="mx-auto max-w-3xl">
          {offerHelp && (
            <div role="alert" className="rise mb-3 rounded-3xl bg-peach p-5 text-on-peach">
              <div className="mb-4 flex items-start justify-between gap-3">
                <p className="text-lg font-light leading-snug">
                  That sounds very heavy. You don’t have to wait for a reply here: someone trained
                  for this can talk with you now.
                </p>
                <button
                  type="button"
                  onClick={() => setOfferHelp(false)}
                  aria-label="Close"
                  className="btn -mr-2 -mt-2 w-11 shrink-0 p-0 hover:bg-peach-strong"
                >
                  <Icon name="close" />
                </button>
              </div>
              <CrisisActions />
            </div>
          )}
          {error && (
            <p role="alert" className="mb-2 rounded-2xl bg-danger-wash px-4 py-3 text-sm text-danger">
              {error}
            </p>
          )}
          <Composer
            ref={composer}
            onSend={send}
            placeholder="Share something supportive…"
            maxLength={1000}
          />
          <p className="mt-2 flex items-center justify-center gap-2 text-[0.8125rem] text-ink-3">
            <span
              aria-hidden
              className={`h-2 w-2 rounded-full ${connection === "live" ? "bg-mint" : "bg-ink-3/40"}`}
            />
            <span role="status">{CONNECTION[connection]}</span>
            {connection === "live" && <span>Anyone who joins can read this room.</span>}
          </p>
        </div>
      </div>
    </main>
  );
}

type MessageRun = { name: string; mine: boolean; messages: RoomMessage[] };

const RUN_GAP = 10 * 60_000;

/** Messages one person sent in a row, so their name isn't repeated on each. */
function toRuns(messages: RoomMessage[]): MessageRun[] {
  const runs: MessageRun[] = [];
  for (const message of messages) {
    const name = message.user_name?.trim() || "Someone";
    const run = runs[runs.length - 1];
    const previous = run?.messages[run.messages.length - 1];
    if (
      previous &&
      run.name === name &&
      run.mine === message.mine &&
      Date.parse(message.created_at) - Date.parse(previous.created_at) < RUN_GAP
    ) {
      run.messages.push(message);
    } else {
      runs.push({ name, mine: message.mine, messages: [message] });
    }
  }
  return runs;
}

const timeOf = (date: string) =>
  new Date(date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

function Run({
  name,
  mine = false,
  time,
  messages,
}: {
  name: string;
  mine?: boolean;
  time?: string;
  messages: Pick<RoomMessage, "id" | "content">[];
}) {
  return (
    <li className={`flex gap-3 ${mine ? "justify-end" : ""}`}>
      {!mine && <Avatar name={name} />}
      <div className={`flex min-w-0 max-w-[85%] flex-col gap-1.5 sm:max-w-[78%] ${mine ? "items-end" : "items-start"}`}>
        <p className="px-1 text-sm">
          <span className="font-medium">{mine ? "You" : name}</span>{" "}
          <span className="text-ink-3">{time}</span>
        </p>
        {messages.map((message) => (
          <p
            key={message.id}
            className={`rise whitespace-pre-wrap break-words rounded-[1.375rem] px-5 py-3 leading-relaxed text-on-peach [overflow-wrap:anywhere] ${
              mine ? "rounded-br-lg bg-peach-strong" : "rounded-bl-lg bg-peach"
            }`}
          >
            {message.content}
          </p>
        ))}
      </div>
    </li>
  );
}

const TONES = [
  "bg-mint text-on-mint",
  "bg-[var(--sun-a)] text-on-sun",
  "bg-wash-strong text-ink",
  "bg-peach-strong text-on-peach",
];

/** An initial on a colour that stays the same for the same name. */
function Avatar({ name }: { name: string }) {
  const sum = [...name].reduce((total, letter) => total + letter.codePointAt(0)!, 0);
  return (
    <span
      aria-hidden
      className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full font-medium ${TONES[sum % TONES.length]}`}
    >
      {[...name][0].toUpperCase()}
    </span>
  );
}
