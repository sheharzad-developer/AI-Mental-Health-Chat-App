"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChatSidebar } from "@/components/ChatSidebar";
import { WellnessChat, type InitialMessage } from "@/components/WellnessChat";
import type { ChatThread } from "@/lib/chats";

type Props = {
  /** Whose account this is, as shown in the sidebar. */
  account: string;
  firstName: string | null;
  isDemo: boolean;
  /** Null when they couldn't be loaded. */
  chats: ChatThread[] | null;
  /** Server time, so date groups match between server and first client render. */
  now: string;
  /** The chat named in the address, whether or not it was found. */
  requestedId: string | null;
  activeChatId: string | null;
  initialMessages: InitialMessage[];
};

/**
 * Holds the sidebar and the conversation together, and decides when the
 * conversation on screen should be replaced.
 *
 * `liveId` is the chat being shown. It can run ahead of `serverId`, which is what
 * the server last rendered: a new chat gets its id mid-reply, and when the server
 * catches up that must not reset the conversation in progress. Any other change of
 * `serverId` means the user opened a different chat.
 */
export function ChatShell({
  account,
  firstName,
  isDemo,
  chats,
  now,
  requestedId,
  activeChatId,
  initialMessages,
}: Props) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState({ serverId: activeChatId, liveId: activeChatId, key: 0 });
  const [lastChats, setLastChats] = useState(chats);

  // The server can lose sight of the chat on screen, for instance when the database
  // is away for a moment. What someone is reading stays while the address names it.
  const serverId = activeChatId ?? (requestedId === view.liveId ? requestedId : null);
  if (view.serverId !== serverId) {
    setView({
      serverId,
      liveId: serverId,
      key: serverId === view.liveId ? view.key : view.key + 1,
    });
  }
  // The list in the sidebar stays too.
  if (chats && chats !== lastChats) setLastChats(chats);

  const startNew = () => setView((v) => ({ ...v, liveId: null, key: v.key + 1 }));

  return (
    <div className="fixed inset-0 flex overflow-hidden">
      <ChatSidebar
        account={account}
        chats={lastChats ?? []}
        unreachable={chats === null}
        now={now}
        activeChatId={view.liveId}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNew={startNew}
        onDeleted={(id) => {
          if (id !== view.liveId) return;
          startNew();
          router.replace("/chat");
        }}
      />
      <WellnessChat
        key={view.key}
        firstName={firstName}
        isDemo={isDemo}
        initialChatId={view.liveId}
        initialMessages={activeChatId === view.liveId ? initialMessages : []}
        onMenu={() => setMenuOpen(true)}
        onChatCreated={(id) => {
          setView((v) => ({ ...v, liveId: id }));
          // Also lists the new chat in the sidebar. Changing the address without the
          // router confuses it, and it can end up reloading the page mid-conversation.
          router.replace(`/chat?id=${id}`, { scroll: false });
        }}
        onReplied={() => router.refresh()}
      />
    </div>
  );
}
