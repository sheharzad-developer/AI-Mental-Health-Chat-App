"use client";

import { EventType } from "@ag-ui/core";
import { useCallback, useEffect, useRef, useState } from "react";
import { BreathingGuide, type BreathingGuideHandle } from "@/components/BreathingGuide";
import { ChatWelcome } from "@/components/ChatWelcome";
import { Composer, type ComposerHandle } from "@/components/Composer";
import { CrisisHelpButton } from "@/components/CrisisHelp";
import { Icon } from "@/components/icons";
import { CompanionMessage, CrisisMessage, Thinking, UserMessage } from "@/components/Messages";
import { PulseLine, type PulseLineHandle, type PulseMode } from "@/components/PulseLine";
import { composeAnswer, toSpokenText } from "@/lib/wellness-format";

type Role = "user" | "assistant";

export type InitialMessage = { role: Role; content: string; crisis?: boolean };

type ChatMessage = InitialMessage & {
  id: string;
  /** Streamed in this session, so it is revealed word by word. */
  live?: boolean;
};

type Props = {
  firstName: string | null;
  isDemo: boolean;
  initialChatId: string | null;
  initialMessages: InitialMessage[];
  onMenu: () => void;
  /** A new conversation was saved and now has an id. */
  onChatCreated: (id: string) => void;
  /** A reply finished and was saved. */
  onReplied: () => void;
};

export function WellnessChat({
  firstName,
  isDemo,
  initialChatId,
  initialMessages,
  onMenu,
  onChatCreated,
  onReplied,
}: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    initialMessages.map((m, i) => ({ ...m, id: `saved-${i}` })),
  );
  const [chatId, setChatId] = useState(initialChatId);
  const [threadId] = useState(() => initialChatId ?? crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [question, setQuestion] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [showWelcome, setShowWelcome] = useState(initialMessages.length === 0);
  const [atEnd, setAtEnd] = useState(true);

  const abortRef = useRef<AbortController | null>(null);
  const composer = useRef<ComposerHandle>(null);
  const pulse = useRef<PulseLineHandle>(null);
  const breathing = useRef<BreathingGuideHandle>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const lastTop = useRef(0);

  const started = messages.length > 0;
  const last = messages[messages.length - 1];
  const waiting = busy && last?.role === "user";
  const mode: PulseMode = waiting ? "thinking" : busy || speaking ? "speaking" : "idle";

  // Leaving this conversation cancels any reply still on its way.
  useEffect(() => () => abortRef.current?.abort(), []);

  // Keep the newest words in view, unless the reader has scrolled up.
  useEffect(() => {
    const box = scroller.current;
    const content = column.current;
    if (!box || !content) return;
    let raf = 0;
    const follow = () => {
      const gap = box.scrollHeight - box.clientHeight - box.scrollTop;
      if (!following.current || gap < 1) {
        raf = 0;
        return;
      }
      box.scrollTop += Math.max(1, gap * 0.16);
      raf = requestAnimationFrame(follow);
    };
    box.scrollTop = box.scrollHeight;
    const sizes = new ResizeObserver(() => {
      if (following.current && !raf) raf = requestAnimationFrame(follow);
    });
    sizes.observe(content);
    sizes.observe(box);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
    };
  }, []);

  const onScroll = () => {
    const box = scroller.current;
    if (!box) return;
    const gap = box.scrollHeight - box.clientHeight - box.scrollTop;
    // Following only ever moves down, so any move up is the reader looking back.
    // They get the live view again by returning to the end.
    if (box.scrollTop < lastTop.current - 1 && gap > 4) following.current = false;
    else if (gap < 24) following.current = true;
    lastTop.current = box.scrollTop;
    // While following, a gap only means the view is still catching up.
    setAtEnd(following.current || gap < 96);
  };

  const stopFollowing = () => {
    following.current = false;
  };

  const jumpToEnd = () => {
    following.current = true;
    const box = scroller.current;
    box?.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  };

  const run = useCallback(
    async (thread: ChatMessage[]) => {
      setMessages(thread);
      setError(null);
      setBusy(true);
      following.current = true;

      const controller = new AbortController();
      abortRef.current = controller;

      const crisisIds = new Set<string>();
      const localIds = new Map<string, string>(); // server messageId -> local id
      let failure: string | null = null;

      const append = (serverId: string, delta: string) => {
        const known = localIds.get(serverId);
        if (known) {
          setMessages((all) =>
            all.map((m) => (m.id === known ? { ...m, content: m.content + delta } : m)),
          );
          return;
        }
        const id = crypto.randomUUID();
        localIds.set(serverId, id);
        const crisis = crisisIds.has(serverId);
        if (crisis) setAnnouncement(toSpokenText(delta));
        else setSpeaking(true);
        setMessages((all) => [
          ...all,
          { id, role: "assistant", content: delta, crisis, live: !crisis },
        ]);
      };

      const handleEvent = (evt: { type: EventType } & Record<string, unknown>) => {
        switch (evt.type) {
          case EventType.TEXT_MESSAGE_CONTENT:
          case EventType.TEXT_MESSAGE_CHUNK: {
            const id = typeof evt.messageId === "string" ? evt.messageId : "";
            const delta = typeof evt.delta === "string" ? evt.delta : "";
            if (id && delta) append(id, delta);
            break;
          }
          case EventType.STATE_SNAPSHOT: {
            const snap = evt.snapshot as { chatId?: string | null } | undefined;
            if (snap?.chatId && !chatId) {
              setChatId(snap.chatId);
              onChatCreated(snap.chatId);
            }
            break;
          }
          case EventType.CUSTOM: {
            if (evt.name === "crisis_detected") {
              const value = evt.value as { messageId?: string } | undefined;
              if (value?.messageId) crisisIds.add(value.messageId);
            }
            break;
          }
          case EventType.RUN_ERROR: {
            failure = typeof evt.message === "string" ? evt.message : "Run failed";
            break;
          }
        }
      };

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "text/event-stream",
          },
          body: JSON.stringify({
            threadId,
            runId: crypto.randomUUID(),
            messages: thread.map(({ role, content }) => ({ role, content })),
            state: { chatId },
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(data?.error ?? `Request failed (${res.status})`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let end: number;
          while ((end = buffer.indexOf("\n\n")) !== -1) {
            const frame = buffer.slice(0, end);
            buffer = buffer.slice(end + 2);
            for (const line of frame.split("\n")) {
              if (!line.startsWith("data:")) continue;
              const json = line.slice(5).trimStart();
              if (!json) continue;
              try {
                handleEvent(JSON.parse(json));
              } catch {
                // ignore malformed event
              }
            }
          }
        }
      } catch (e) {
        failure = e instanceof Error ? e.message : "Request failed";
      }

      // Stopped by the user, or the conversation was closed: not an error.
      if (controller.signal.aborted) failure = null;
      else if (!failure && localIds.size === 0) failure = "The reply came back empty";

      if (abortRef.current === controller) abortRef.current = null;
      setError(failure);
      setBusy(false);
      if (!failure && !controller.signal.aborted) onReplied();
    },
    [chatId, threadId, onChatCreated, onReplied],
  );

  const send = (text: string) => {
    if (busy) return;
    const content = question ? composeAnswer(question, text) : text;
    setQuestion(null);
    void run([...messages, { id: crypto.randomUUID(), role: "user", content }]);
  };

  const retry = () => {
    // Drop a reply that broke off halfway and ask again.
    const lastUser = messages.findLastIndex((m) => m.role === "user");
    if (!busy && lastUser >= 0) void run(messages.slice(0, lastUser + 1));
  };

  const answer = (q: string) => {
    setQuestion(q);
    composer.current?.focus();
  };

  return (
    <main className="relative isolate flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-paper">
      {showWelcome && (
        <div
          className="contents"
          onTransitionEnd={(e) => {
            if (started && e.propertyName === "opacity") setShowWelcome(false);
          }}
        >
          <ChatWelcome
            firstName={firstName}
            isDemo={isDemo}
            leaving={started}
            onPick={(m) => send(m.opener)}
          />
        </div>
      )}

      <header className="relative z-10 flex shrink-0 items-center gap-2 px-3 pb-2 pt-[calc(0.75rem+env(safe-area-inset-top))] sm:px-5">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          className="btn w-11 shrink-0 p-0 hover:bg-wash lg:hidden"
        >
          <Icon name="menu" size={22} />
        </button>
        <div className="min-w-0 flex-1 lg:pl-3">
          <p className="truncate font-medium leading-tight">Companion</p>
          <p className="truncate text-[0.8125rem] leading-tight text-ink-2">
            {isDemo ? "Private demo" : "Supportive, not clinical"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => breathing.current?.open()}
          aria-label="Breathe with me"
          className="btn bg-wash px-3 text-ink hover:bg-wash-strong sm:px-4"
        >
          <Icon name="breath" />
          <span className="hidden sm:inline">Breathe</span>
        </button>
        <CrisisHelpButton />
      </header>

      <div
        ref={scroller}
        onScroll={onScroll}
        onWheel={(e) => e.deltaY < 0 && stopFollowing()}
        onTouchMove={stopFollowing}
        onKeyDown={(e) => /^(PageUp|ArrowUp|Home)$/.test(e.key) && stopFollowing()}
        role="log"
        aria-label="Conversation"
        aria-live="off"
        tabIndex={started ? 0 : -1}
        className={`min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none ${
          started ? "" : "pointer-events-none"
        }`}
      >
        <div ref={column} className="mx-auto max-w-3xl space-y-8 px-5 pb-12 pt-6 sm:px-8">
          {messages.map((m, i) => {
            if (m.role === "user") return <UserMessage key={m.id} content={m.content} />;
            if (m.crisis) return <CrisisMessage key={m.id} content={m.content} />;
            const newest = i === messages.length - 1;
            return (
              <CompanionMessage
                key={m.id}
                content={m.content}
                live={m.live}
                complete={!(newest && busy)}
                onSettled={() => {
                  setSpeaking(false);
                  setAnnouncement(toSpokenText(m.content));
                }}
                onAnswer={newest && !busy ? answer : undefined}
                onBreathe={newest ? () => breathing.current?.open() : undefined}
              />
            );
          })}
          {waiting && <Thinking />}
          {error && (
            <div role="alert" className="rise rounded-3xl bg-wash p-5">
              <p className="font-medium">I couldn’t finish that reply</p>
              <p className="mt-1 leading-relaxed text-ink-2">Your message is still here.</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <button type="button" onClick={retry} className="btn btn-mint">
                  Try again
                </button>
                <details className="min-w-0 text-sm text-ink-2">
                  <summary className="py-2">What went wrong</summary>
                  <p className="break-words pb-1">{error}</p>
                </details>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Read out once per reply, rather than word by word as it streams. */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div
        className={`relative z-10 shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-5 transition-colors duration-700 sm:px-5 ${
          started
            ? "bg-paper text-ink-3"
            : "bg-linear-to-t from-deep from-65% to-transparent text-on-deep"
        }`}
      >
        {started && <PulseLine mode={mode} ref={pulse} />}
        {started && !atEnd && (
          <button
            type="button"
            onClick={jumpToEnd}
            aria-label="Jump to the latest message"
            className="btn btn-ink rise absolute -top-14 left-1/2 -ml-5.5 w-11 p-0"
          >
            <Icon name="arrowDown" />
          </button>
        )}
        <div className="mx-auto max-w-3xl">
          <Composer
            ref={composer}
            busy={busy}
            question={question}
            onDropQuestion={() => setQuestion(null)}
            onSend={send}
            onStop={() => abortRef.current?.abort()}
            onType={(at) => pulse.current?.beat(at)}
          />
          <p className="mx-auto mt-2.5 max-w-xl text-center text-[0.8125rem] leading-snug">
            If you’re struggling with self-harm or suicidal thoughts, please reach out to a crisis
            line or emergency services where you live.
          </p>
        </div>
      </div>

      <BreathingGuide ref={breathing} />
    </main>
  );
}
