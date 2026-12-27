"use client";

import { Fragment, type ReactNode } from "react";
import { CrisisActions } from "@/components/CrisisHelp";
import { Icon } from "@/components/icons";
import { useReveal } from "@/lib/use-reveal";
import { parseReply, splitAnswer, toBlocks, toQuestions } from "@/lib/wellness-format";

export function UserMessage({ content }: { content: string }) {
  const { question, text } = splitAnswer(content);
  return (
    <article aria-label="You said" className="rise flex justify-end">
      <div className="max-w-[88%] rounded-[1.375rem] rounded-br-lg bg-peach px-5 py-3.5 text-on-peach sm:max-w-[78%]">
        {question && <p className="mb-1.5 text-sm leading-snug text-on-peach-2">{question}</p>}
        <p className="whitespace-pre-wrap break-words leading-relaxed">{text}</p>
      </div>
    </article>
  );
}

export function CompanionMessage({
  content,
  live = false,
  complete = true,
  onSettled,
  onAnswer,
  onBreathe,
}: {
  content: string;
  /** Reveal word by word from the moment this mounts. */
  live?: boolean;
  /** Whether `content` is final or still arriving. */
  complete?: boolean;
  onSettled?: () => void;
  /** When given, follow-up questions can be tapped to answer them. */
  onAnswer?: (question: string) => void;
  /** When given, replies that mention breathing offer the guided version. */
  onBreathe?: () => void;
}) {
  const { visible, settled } = useReveal(content, { live, complete, onSettled });
  const reply = parseReply(visible, !settled);

  if (reply.kind === "pending") return <Thinking />;

  const breathe = settled && onBreathe && /\bbreath/i.test(content) && (
    <button type="button" onClick={onBreathe} className="btn btn-mint rise mt-4">
      <Icon name="breath" />
      Breathe with me
    </button>
  );

  if (reply.kind === "plain") {
    return (
      <Companion>
        <Prose text={reply.text} soft={live} />
        {breathe}
      </Companion>
    );
  }

  return (
    <Companion>
      {reply.intro && <Prose text={reply.intro} soft={live} />}
      {reply.sections.map(({ heading, body }, i) => {
        if (!body) return null;
        if (heading === "Acknowledgment") {
          return <Prose key={i} text={body} soft={live} className="text-xl font-light leading-normal" />;
        }
        if (heading === "Insight") return <Prose key={i} text={body} soft={live} />;
        if (heading === "Suggestion") {
          return (
            <section key={i} className="rounded-3xl bg-wash p-5">
              <h3 className="mb-2 text-sm font-medium text-leaf">Something to try</h3>
              <Prose text={body} soft={live} />
              {breathe}
            </section>
          );
        }
        return (
          <FollowUp key={i} body={body} soft={live} onAnswer={settled ? onAnswer : undefined} />
        );
      })}
    </Companion>
  );
}

function FollowUp({
  body,
  soft,
  onAnswer,
}: {
  body: string;
  soft: boolean;
  onAnswer?: (question: string) => void;
}) {
  const { lead, questions } = toQuestions(body);
  return (
    <section>
      {lead && <Prose text={lead} soft={soft} className="mb-3" />}
      {questions.length > 0 && (
        <>
          <h3 className="mb-1 text-sm font-medium text-leaf">
            {questions.length > 1 ? "Answer any one, or none" : "If you'd like to say more"}
          </h3>
          <ul className="divide-y divide-rule border-y border-rule">
            {questions.map((question, i) => (
              <li key={i}>
                {onAnswer ? (
                  <button
                    type="button"
                    onClick={() => onAnswer(question)}
                    className="group flex w-full items-center gap-4 py-3.5 text-left leading-snug transition-colors hover:text-leaf"
                  >
                    <span className="min-w-0 flex-1">
                      <Inline text={question} soft={soft} />
                    </span>
                    <Icon
                      name="reply"
                      className="text-ink-3 transition-transform group-hover:-translate-x-0.5 group-hover:text-leaf"
                    />
                  </button>
                ) : (
                  <p className="py-3.5 leading-snug">
                    <Inline text={question} soft={soft} />
                  </p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/**
 * The fixed crisis response. Shown whole and at once, with the phone actions
 * directly under the first paragraph so nobody has to read down to find them.
 */
export function CrisisMessage({ content }: { content: string }) {
  const reply = parseReply(content);
  const parts = reply.kind === "sections" ? reply.sections.map((s) => s.body) : [content];
  return (
    <article
      aria-label="Important message from your companion"
      className="rise space-y-4 rounded-3xl bg-peach p-5 leading-relaxed text-on-peach sm:p-7"
    >
      <p className="text-xl font-light leading-normal">{parts[0]}</p>
      <CrisisActions />
      {parts.slice(1).map((part, i) => (
        <p key={i}>{part}</p>
      ))}
    </article>
  );
}

export function Thinking() {
  return (
    <div role="status" className="flex h-7 items-center text-leaf">
      <span className="sr-only">Your companion is thinking</span>
      <svg viewBox="0 0 44 20" width="55" height="25" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M1 11h9l3-8 4 14 3-6h7l2-5 3 8 2-3h9" className="opacity-20" />
        <path
          d="M1 11h9l3-8 4 14 3-6h7l2-5 3 8 2-3h9"
          strokeDasharray="22 40"
          style={{ animation: "trace 1.5s linear infinite" }}
        />
      </svg>
    </div>
  );
}

function Companion({ children }: { children: ReactNode }) {
  return (
    <article aria-label="Your companion said" className="space-y-5 text-[1.0625rem] leading-[1.7]">
      {children}
    </article>
  );
}

function Prose({ text, soft, className = "" }: { text: string; soft: boolean; className?: string }) {
  return (
    <div className={`space-y-3 break-words ${className}`}>
      {toBlocks(text).map((block, i) => {
        if (block.type === "p") {
          return (
            <p key={i} className="whitespace-pre-line">
              <Inline text={block.text} soft={soft} />
            </p>
          );
        }
        const items = block.items.map((item, j) => (
          <li key={j} className="pl-1.5">
            <Inline text={item} soft={soft} />
          </li>
        ));
        return block.type === "ol" ? (
          <ol key={i} start={block.start} className="list-decimal space-y-2 pl-6 marker:font-medium marker:text-leaf">
            {items}
          </ol>
        ) : (
          <ul key={i} className="list-disc space-y-2 pl-6 marker:text-leaf">
            {items}
          </ul>
        );
      })}
    </div>
  );
}

/** Handles **bold** and *italic*. Everything else is shown as written. */
function Inline({ text, soft }: { text: string; soft: boolean }) {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) => {
    const bold = /^\*\*[^*]+\*\*$/.test(part);
    const italic = !bold && /^\*[^*\s][^*]*\*$/.test(part);
    const inner = bold ? part.slice(2, -2) : italic ? part.slice(1, -1) : part;
    const words = soft ? softWords(inner) : inner;
    if (bold) return <strong key={i} className="font-medium">{words}</strong>;
    if (italic) return <em key={i}>{words}</em>;
    return <Fragment key={i}>{words}</Fragment>;
  });
}

const softWords = (text: string) =>
  text.split(/(\s+)/).map((token, i) =>
    /\S/.test(token) ? (
      <span key={i} className="word">
        {token}
      </span>
    ) : (
      token
    ),
  );
