"use client";

import { useLinkStatus } from "next/link";
import { signOut } from "next-auth/react";
import { useEffect, useState, useSyncExternalStore, useTransition, type MouseEvent } from "react";
import { deleteChatAction } from "@/app/chat/actions";
import { Icon, type IconName } from "@/components/icons";
import { Wordmark } from "@/components/Logo";
import { PageLink } from "@/components/PageLink";
import type { ChatThread } from "@/lib/chats";
import { groupByDay } from "@/lib/dates";

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/doctors", label: "Therapists", icon: "therapist" },
  { href: "/community", label: "Community", icon: "community" },
  { href: "/bookings", label: "Bookings", icon: "calendar" },
  { href: "/pricing", label: "Upgrade", icon: "star" },
];

type Props = {
  account: string;
  chats: ChatThread[];
  /** The saved chats can't be loaded right now, so the list may be old or empty. */
  unreachable: boolean;
  now: string;
  activeChatId: string | null;
  /** Mobile drawer state. The sidebar is always visible on large screens. */
  open: boolean;
  onClose: () => void;
  onNew: () => void;
  onDeleted: (id: string) => void;
};

const subscribe = () => () => {};

export function ChatSidebar({
  account,
  chats,
  unreachable,
  now,
  activeChatId,
  open,
  onClose,
  onNew,
  onDeleted,
}: Props) {
  // Days are counted in UTC until hydration, then in the visitor's own zone.
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const groups = groupByDay(chats, (c) => c.updated_at, now, hydrated);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  function handleNew(e: MouseEvent) {
    // Opening in a new tab should leave this conversation alone.
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    onNew();
    onClose();
  }

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden
        className={`fixed inset-0 z-40 bg-[#02130f]/50 transition-opacity duration-200 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        aria-label="Conversations"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(19rem,86vw)] shrink-0 flex-col bg-wash pb-[env(safe-area-inset-bottom)] transition-[transform,visibility] duration-200 lg:visible lg:static lg:w-72 lg:translate-x-0 ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex shrink-0 items-center justify-between px-5 pb-3 pt-4">
          <PageLink href="/chat" onClick={handleNew}>
            <Wordmark />
          </PageLink>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="btn -mr-3 w-11 p-0 hover:bg-wash-strong lg:hidden"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="shrink-0 px-3 pb-2">
          <PageLink href="/chat" onClick={handleNew} className="btn btn-mint w-full">
            <Icon name="plus" size={18} />
            New chat
          </PageLink>
        </div>

        <nav aria-label="Past conversations" className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
          {(unreachable || chats.length === 0) && (
            <p className="px-3 py-2 text-sm leading-relaxed text-ink-3">
              {unreachable
                ? "Your saved chats can’t be reached right now."
                : "Your past conversations will show here."}
            </p>
          )}
          {groups.map(({ label, items }) => (
            <section key={label} className="mb-4">
              <h2 className="px-3 pb-1 pt-2 text-sm text-ink-3">{label}</h2>
              <ul>
                {items.map((chat) => (
                  <ChatRow
                    key={chat.id}
                    chat={chat}
                    active={chat.id === activeChatId}
                    onOpen={onClose}
                    onDeleted={onDeleted}
                  />
                ))}
              </ul>
            </section>
          ))}
        </nav>

        <nav aria-label="AuraAi" className="shrink-0 border-t border-rule p-3">
          {NAV.map((item) => (
            <PageLink
              key={item.href}
              href={item.href}
              className="flex min-h-11 items-center gap-3 rounded-2xl px-3 text-[0.9375rem] transition-colors hover:bg-wash-strong"
            >
              <Icon name={item.icon} className="text-leaf" />
              {item.label}
            </PageLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 border-t border-rule py-2 pl-6 pr-3">
          <span className="min-w-0 flex-1 truncate text-sm text-ink-2" title={account}>
            {account}
          </span>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            aria-label="Sign out"
            title="Sign out"
            className="btn w-11 p-0 text-ink-2 hover:bg-wash-strong"
          >
            <Icon name="signOut" />
          </button>
        </div>
      </aside>
    </>
  );
}

function ChatRow({
  chat,
  active,
  onOpen,
  onDeleted,
}: {
  chat: ChatThread;
  active: boolean;
  onOpen: () => void;
  onDeleted: (id: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [failed, setFailed] = useState(false);
  const [deleting, startDelete] = useTransition();

  if (confirming) {
    return (
      <li className="flex min-h-11 items-center gap-1 rounded-2xl bg-wash-strong pl-3 pr-1 text-sm">
        <span role="status" className="min-w-0 flex-1 truncate">
          {failed ? "Not deleted" : "Delete this chat?"}
        </span>
        <button
          type="button"
          autoFocus
          disabled={deleting}
          onClick={() =>
            startDelete(async () => {
              try {
                await deleteChatAction(chat.id);
              } catch {
                setFailed(true);
                return;
              }
              onDeleted(chat.id);
            })
          }
          className="min-h-9 rounded-full px-3 font-medium text-danger hover:bg-paper disabled:opacity-50"
        >
          {deleting ? "Deleting…" : "Delete"}
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={() => {
            setConfirming(false);
            setFailed(false);
          }}
          className="min-h-9 rounded-full px-3 font-medium hover:bg-paper disabled:opacity-50"
        >
          Keep
        </button>
      </li>
    );
  }

  return (
    <li
      className={`group flex items-center rounded-2xl transition-colors ${
        active ? "bg-wash-strong" : "hover:bg-wash-strong/60"
      }`}
    >
      <PageLink
        href={`/chat?id=${chat.id}`}
        onClick={onOpen}
        aria-current={active ? "page" : undefined}
        title={chat.title}
        className={`flex min-h-11 min-w-0 flex-1 items-center rounded-2xl pl-3 text-[0.9375rem] ${
          active ? "font-medium" : "text-ink-2"
        }`}
      >
        <ChatTitle>{chat.title}</ChatTitle>
      </PageLink>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`Delete ${chat.title}`}
        className="grid h-11 w-10 shrink-0 place-items-center rounded-2xl text-ink-3 transition-opacity hover:text-danger focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
      >
        <Icon name="trash" size={17} />
      </button>
    </li>
  );
}

/** Dims while the conversation it links to is loading. */
function ChatTitle({ children }: { children: string }) {
  const { pending } = useLinkStatus();
  return (
    <span className={`truncate transition-opacity ${pending ? "animate-pulse" : ""}`}>
      {children}
    </span>
  );
}
