import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { insertInto, query, sql, transaction } from "@/lib/db";
import { SAMPLE_BOOKINGS, SAMPLE_CHATS } from "@/lib/demo-content";

/**
 * The demo: a one-click way to look around without signing up.
 *
 * Everyone who opens it gets an account of their own, so no visitor sees what
 * another one wrote, and each finds the same sample chats and sessions. What
 * they add is removed after two days.
 */

/** Shown on the sign-in panel. They always work, because they open a new demo. */
export const DEMO_EMAIL = (process.env.DEMO_EMAIL ?? "demo@wellness.app").trim().toLowerCase();
export const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? "demo1234";

// Addresses ending in .invalid are guaranteed never to be real.
const DEMO_DOMAIN = "@demo.invalid";
const KEPT_FOR_MS = 2 * 24 * 60 * 60_000;

const NAMES = [
  "Birch", "Brook", "Cedar", "Clover", "Coral", "Fern", "Finch", "Hazel",
  "Heron", "Iris", "Juniper", "Lark", "Maple", "Olive", "Pebble", "River",
  "Robin", "Sage", "Sparrow", "Tern", "Thistle", "Willow", "Wren", "Yarrow",
];

export const isDemo = (email: string) => email.endsWith(DEMO_DOMAIN);

export const isDemoSignIn = (email: string, password: string) =>
  email === DEMO_EMAIL && password === DEMO_PASSWORD;

/** Addresses nobody can sign up with. */
export const isReservedForDemo = (email: string) => email === DEMO_EMAIL || isDemo(email);

/** Whose account this is, in words a visitor recognises. */
export const accountLabel = (email: string) => (isDemo(email) ? "Demo account" : email);

/** A new demo account. It needs no database, so opening the demo can't fail. */
export function newDemoVisitor() {
  const id = randomUUID();
  const name = NAMES[Math.floor(Math.random() * NAMES.length)];
  // The name is what other people see in the community room.
  return { id, email: id + DEMO_DOMAIN, name: `${name} (guest)` };
}

/** Fills a demo account the first time it's used. Does nothing for other accounts. */
export async function prepareDemo(email: string): Promise<void> {
  if (!isDemo(email)) return;
  const known = await query(sql`select email from demo_visitors where email = ${email}`);
  if (known.length > 0) return;
  await transaction(samplesFor(email));
  after(removeOldDemos);
}

function samplesFor(email: string) {
  const now = new Date();
  const created_at = now.toISOString();
  // Ids that follow from the account, so two pages loading at once add nothing twice.
  const id = (name: string) => `${email.slice(0, -DEMO_DOMAIN.length)}-${name}`;

  const chats = SAMPLE_CHATS.map((chat, i) => ({
    id: id(`chat-${i}`),
    user_email: email,
    title: [...chat.messages[0]].slice(0, 60).join(""),
    created_at,
    updated_at: new Date(now.getTime() - chat.ago).toISOString(),
  }));

  const messages = SAMPLE_CHATS.flatMap((chat, i) =>
    chat.messages.map((content, j) => ({
      id: id(`chat-${i}-${j}`),
      chat_id: chats[i].id,
      role: j % 2 === 0 ? "user" : "assistant",
      content,
      created_at: new Date(now.getTime() - chat.ago + j * 1000).toISOString(),
    })),
  );

  const bookings = SAMPLE_BOOKINGS.map(({ days, hour, doctorId, notes }, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    date.setHours(hour, 0, 0, 0);
    return {
      id: id(`booking-${i}`),
      user_email: email,
      doctor_id: doctorId,
      scheduled_for: date.toISOString(),
      notes,
      status: "booked",
      created_at,
    };
  });

  return [
    insertInto("demo_visitors", [{ email, created_at }]),
    insertInto("chats", chats),
    insertInto("chat_messages", messages),
    insertInto("bookings", bookings),
  ];
}

async function removeOldDemos(): Promise<void> {
  const oldest = new Date(Date.now() - KEPT_FOR_MS).toISOString();
  const demo = `%${DEMO_DOMAIN}`;
  await transaction([
    sql`delete from chats where user_email like ${demo} and created_at < ${oldest}`,
    sql`delete from bookings where user_email like ${demo} and created_at < ${oldest}`,
    sql`delete from messages where user_email like ${demo} and created_at < ${oldest}`,
    sql`delete from demo_visitors where created_at < ${oldest}`,
  ]);
}
