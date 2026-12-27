"use client";

import { useActionState, useState } from "react";
import { signInAction, signUpAction } from "@/app/actions/auth";

type Mode = "signin" | "signup";

export function AuthForm({
  initialMode = "signin",
  temporary,
}: {
  initialMode?: Mode;
  /** Whether accounts made on this server disappear after a while. */
  temporary: boolean;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const isSignup = mode === "signup";

  const action = isSignup ? signUpAction : signInAction;
  const [state, formAction, isPending] = useActionState(action, { error: null });

  return (
    <form action={formAction} className="space-y-4" key={mode}>
      {isSignup && (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">
            Name <span className="font-normal text-ink-3">(optional)</span>
          </span>
          <input name="name" type="text" autoComplete="given-name" maxLength={80} className="field" />
        </label>
      )}
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">
          Password{" "}
          {isSignup && <span className="font-normal text-ink-3">(6 characters or more)</span>}
        </span>
        <input
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete={isSignup ? "new-password" : "current-password"}
          className="field"
        />
      </label>

      {state?.error && (
        <p role="alert" className="rounded-2xl bg-danger-wash px-4 py-3 text-sm text-danger">
          {state.error}
        </p>
      )}

      {isSignup && temporary && (
        <p className="text-sm leading-relaxed text-ink-2">
          Accounts on this site are temporary. They’re deleted after a while.
        </p>
      )}

      <button type="submit" disabled={isPending} className="btn btn-mint min-h-12 w-full">
        {isPending ? "One moment…" : isSignup ? "Create account" : "Sign in"}
      </button>

      <p className="text-center text-sm text-ink-2">
        {isSignup ? "Already have an account?" : "New here?"}{" "}
        <button
          type="button"
          onClick={() => setMode(isSignup ? "signin" : "signup")}
          className="font-medium text-leaf underline underline-offset-4"
        >
          {isSignup ? "Sign in" : "Create a free account"}
        </button>
      </p>
    </form>
  );
}
