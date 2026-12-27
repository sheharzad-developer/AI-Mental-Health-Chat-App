"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

type Props = {
  email: string;
  password: string;
  action: () => Promise<void>;
};

export function DemoLoginCard({ email, password, action }: Props) {
  return (
    <div className="rounded-3xl bg-wash p-5">
      <h3 className="font-medium">Just looking around?</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-2">
        Open a demo of your own, with sample chats to explore. Nobody else can see it, and it’s
        cleared after two days.
      </p>
      <form action={action} className="mt-4">
        <DemoButton />
      </form>
      <dl className="mt-3 text-sm">
        <Credential label="Email" value={email} />
        <Credential label="Password" value={password} />
      </dl>
    </div>
  );
}

function DemoButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-ink w-full">
      {pending ? "Opening the demo…" : "Open the demo"}
    </button>
  );
}

function Credential({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // Clipboard blocked (insecure context, permission denied) — silent.
    }
  };

  return (
    <div className="flex items-center gap-3">
      <dt className="w-20 shrink-0 text-ink-3">{label}</dt>
      <dd className="flex min-w-0 flex-1 items-center gap-3">
        <span className="min-w-0 flex-1 break-words">{value}</span>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy demo ${label.toLowerCase()}`}
          className="shrink-0 rounded-full px-2.5 py-2 font-medium text-leaf hover:bg-wash-strong"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </dd>
    </div>
  );
}
