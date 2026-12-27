import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ChatShell } from "@/components/ChatShell";
import { getChat, listChats } from "@/lib/chats";
import { accountLabel, isDemo, prepareDemo } from "@/lib/demo";
import { skyViewport } from "@/lib/viewport";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Chat" };
export const viewport = skyViewport;

export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.email) redirect("/");
  const { email, name } = session.user;
  const { id } = await searchParams;

  // Talking works even when the saved chats can’t be loaded.
  await prepareDemo(email).catch(() => {});
  const [chats, open] = await Promise.all([
    listChats(email).catch(() => null),
    id ? getChat(id, email).catch(() => null) : null,
  ]);

  return (
    <ChatShell
      account={accountLabel(email)}
      firstName={name?.trim().split(/\s+/)[0] || null}
      isDemo={isDemo(email)}
      chats={chats}
      now={new Date().toISOString()}
      requestedId={id ?? null}
      activeChatId={open?.id ?? null}
      initialMessages={open?.messages ?? []}
    />
  );
}
