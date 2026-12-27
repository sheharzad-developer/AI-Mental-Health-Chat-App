"use server";

import { auth } from "@/auth";
import { postMessage, type RoomMessage } from "@/lib/community";

export async function sendMessage(
  content: string,
): Promise<{ error: string } | { message: RoomMessage }> {
  const session = await auth();
  if (!session?.user?.email) {
    return { error: "You must be signed in to send messages." };
  }

  const trimmed = content.trim();
  if (!trimmed) return { error: "Message cannot be empty." };
  if (trimmed.length > 1000) return { error: "Message too long (max 1000 chars)." };

  try {
    return { message: await postMessage(session.user.email, session.user.name ?? null, trimmed) };
  } catch {
    return { error: "Your message wasn’t sent. Please try again." };
  }
}
