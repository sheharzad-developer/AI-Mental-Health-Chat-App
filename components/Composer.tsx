"use client";

import {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from "react";
import { Icon } from "@/components/icons";

export type ComposerHandle = {
  focus(): void;
  /** Put text back after it couldn't be sent, unless something new was typed. */
  restore(text: string): void;
};

type Props = {
  /** A reply is on its way: the send button turns into a stop button. */
  busy?: boolean;
  /** A companion question being answered, shown above the text. */
  question?: string | null;
  onDropQuestion?: () => void;
  onSend: (text: string) => void;
  onStop?: () => void;
  /** Called on each keystroke with the caret's rough position, 0 to 1. */
  onType?: (at: number) => void;
  placeholder?: string;
  maxLength?: number;
  ref?: Ref<ComposerHandle>;
};

export function Composer({
  busy = false,
  question = null,
  onDropQuestion,
  onSend,
  onStop,
  onType,
  placeholder = "Share what’s on your mind…",
  maxLength = 12000,
  ref,
}: Props) {
  const [text, setText] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(ref, () => ({
    focus: () => area.current?.focus(),
    restore: (lost) => setText((current) => current || lost),
  }));

  // Grow with the text, up to about eight lines.
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 208)}px`;
  }, [text]);

  function submit() {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    onSend(trimmed);
    setText("");
    area.current?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter also confirms a word in many input methods; don't send then.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  function onChange(value: string) {
    setText(value);
    const line = value.slice(value.lastIndexOf("\n") + 1);
    onType?.(0.12 + 0.76 * ((line.length % 78) / 78));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="rounded-[1.75rem] border border-ink-3/40 bg-paper text-ink transition-colors focus-within:border-leaf"
    >
      {question && (
        <div className="rise flex items-start gap-2 pl-5 pr-2 pt-2">
          <p className="min-w-0 flex-1 pt-2 text-sm leading-snug text-ink-2">{question}</p>
          <button
            type="button"
            onClick={onDropQuestion}
            aria-label="Stop answering this question"
            className="btn min-h-9 w-9 p-0 text-ink-3 hover:bg-wash"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
      <div className="flex items-end gap-2 p-1.5">
        <label htmlFor="wellness-input" className="sr-only">
          Your message
        </label>
        <textarea
          id="wellness-input"
          ref={area}
          rows={1}
          value={text}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={question ? "Your answer…" : placeholder}
          enterKeyHint="send"
          className="max-h-52 min-h-11 flex-1 resize-none bg-transparent py-2.5 pl-4 pr-1 text-[1.0625rem] leading-normal outline-none placeholder:text-ink-3"
        />
        {busy ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop the reply"
            title="Stop"
            className="btn btn-ink w-11 shrink-0 p-0"
          >
            <span className="h-3.5 w-3.5 rounded-[0.25rem] bg-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!text.trim()}
            aria-label="Send"
            title="Send"
            className="btn btn-mint w-11 shrink-0 p-0 disabled:bg-wash-strong disabled:text-ink-3 disabled:opacity-100"
          >
            <Icon name="arrowUp" />
          </button>
        )}
      </div>
    </form>
  );
}
