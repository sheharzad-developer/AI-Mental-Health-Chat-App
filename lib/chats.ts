import { randomUUID } from "node:crypto";
import { insertInto, query, sql } from "@/lib/db";

export type ChatThread = { id: string; title: string; updated_at: string };

export type ChatMessage = { role: "user" | "assistant"; content: string; crisis: boolean };

export function listChats(userEmail: string): Promise<ChatThread[]> {
  return query<ChatThread>(sql`
    select id, title, updated_at from chats
    where user_email = ${userEmail}
    order by updated_at desc
    limit 50`);
}

/** The messages in a chat, or null if this person has no such chat. */
export async function getChat(
  chatId: string,
  userEmail: string,
): Promise<{ id: string; messages: ChatMessage[] } | null> {
  const [chat] = await query<{ id: string }>(sql`
    select id from chats where id = ${chatId} and user_email = ${userEmail}`);
  if (!chat) return null;

  const rows = await query<Omit<ChatMessage, "crisis"> & { crisis: number }>(sql`
    select role, content, crisis from chat_messages
    where chat_id = ${chatId}
    order by created_at`);
  return { id: chat.id, messages: rows.map((m) => ({ ...m, crisis: m.crisis === 1 })) };
}

/** Starts a chat named after its first message, and returns its id. */
export async function createChat(userEmail: string, firstMessage: string): Promise<string> {
  const id = randomUUID();
  const now = new Date().toISOString();
  // Counted in whole characters, so an emoji at the end isn't cut in half.
  const title = [...firstMessage.trim()].slice(0, 60).join("") || "New chat";
  await query(sql`
    insert into chats (id, user_email, title, created_at, updated_at)
    values (${id}, ${userEmail}, ${title}, ${now}, ${now})`);
  return id;
}

/** Saves a message with its reply, but only in a chat that belongs to this person. */
export async function saveExchange(
  chatId: string,
  userEmail: string,
  { message, sentAt, reply }: { message: string; sentAt: Date; reply: string },
): Promise<void> {
  // Messages are read back in order of time, so the reply must come later.
  const repliedAt = new Date(Math.max(Date.now(), sentAt.getTime() + 1)).toISOString();
  const [chat] = await query(sql`
    update chats set updated_at = ${repliedAt}
    where id = ${chatId} and user_email = ${userEmail}
    returning id`);
  if (!chat) return;

  const row = { chat_id: chatId, crisis: 0 };
  await query(
    insertInto("chat_messages", [
      { ...row, id: randomUUID(), role: "user", content: message, created_at: sentAt.toISOString() },
      { ...row, id: randomUUID(), role: "assistant", content: reply, created_at: repliedAt },
    ]),
  );
}

export async function deleteChat(chatId: string, userEmail: string): Promise<void> {
  await query(sql`delete from chats where id = ${chatId} and user_email = ${userEmail}`);
}
