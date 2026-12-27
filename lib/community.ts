import { randomUUID } from "node:crypto";
import { query, sql } from "@/lib/db";

/** A community message as browsers get it: a name, never an email. */
export type RoomMessage = {
  id: string;
  user_name: string | null;
  content: string;
  created_at: string;
  mine: boolean;
};

const OVERLAP_MS = 10_000;

/** The latest hundred messages, oldest first, or only those since a given time. */
export async function listMessages(userEmail: string, since?: string | null): Promise<RoomMessage[]> {
  // Messages can be saved slightly out of order, so look back a little further
  // than asked. The room skips the ones it already has.
  const time = Date.parse(since ?? "");
  const from = Number.isNaN(time) ? "" : new Date(time - OVERLAP_MS).toISOString();
  const rows = await query<Omit<RoomMessage, "mine"> & { user_email: string }>(sql`
    select id, user_email, user_name, content, created_at from messages
    where created_at > ${from}
    order by created_at desc
    limit 100`);
  return rows
    .reverse()
    .map(({ user_email, ...message }) => ({ ...message, mine: user_email === userEmail }));
}

export async function postMessage(
  userEmail: string,
  userName: string | null,
  content: string,
): Promise<RoomMessage> {
  const id = randomUUID();
  const now = new Date().toISOString();
  await query(sql`
    insert into messages (id, user_email, user_name, content, created_at)
    values (${id}, ${userEmail}, ${userName}, ${content}, ${now})`);
  return { id, user_name: userName, content, created_at: now, mine: true };
}
