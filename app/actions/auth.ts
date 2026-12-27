"use server";

import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { ACCOUNT_CREATED, isDatabaseFailure } from "@/lib/auth-errors";
import { DB_UNAVAILABLE } from "@/lib/db";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo";
import { createUser } from "@/lib/users";

export async function signUpAction(_prev: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "").trim();

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  try {
    await createUser(email, password, name);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Sign-up failed." };
  }

  // Auto-signin after successful signup
  try {
    await signIn("credentials", { email, password, redirectTo: "/chat" });
  } catch (e) {
    // signIn throws a redirect — re-throw so Next handles it
    if (e instanceof Error && e.message === "NEXT_REDIRECT") throw e;
    redirect(`/?mode=signin&error=${encodeURIComponent(ACCOUNT_CREATED)}`);
  }
  return { error: null };
}

export async function signInAsDemoAction() {
  try {
    await signIn("credentials", {
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      redirectTo: "/chat",
    });
  } catch (e) {
    if (e instanceof Error && e.message === "NEXT_REDIRECT") throw e;
    console.error("[demo sign-in]", e);
    // A code the page knows, so the details can't end up in the address bar.
    redirect("/?mode=signin&error=DemoFailed");
  }
}

export async function signInAction(_prev: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  try {
    await signIn("credentials", { email, password, redirectTo: "/chat" });
  } catch (e) {
    if (e instanceof Error && e.message === "NEXT_REDIRECT") throw e;
    return { error: isDatabaseFailure(e) ? DB_UNAVAILABLE : "Invalid email or password." };
  }
  return { error: null };
}
