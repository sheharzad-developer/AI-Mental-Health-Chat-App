import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { query, sql } from "@/lib/db";
import { isReservedForDemo } from "@/lib/demo";

export type AppUser = {
  id: string;
  email: string;
  name: string | null;
};

/** Every error this throws has a message that can be shown to the visitor. */
export async function createUser(email: string, password: string, name?: string): Promise<AppUser> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail.includes("@")) {
    throw new Error("Invalid email.");
  }
  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  const user = { id: randomUUID(), email: cleanEmail, name: name?.trim() || null };
  const added = isReservedForDemo(cleanEmail)
    ? []
    : await query(sql`
        insert into users (id, email, password_hash, name, created_at)
        values (
          ${user.id}, ${user.email}, ${await bcrypt.hash(password, 10)}, ${user.name},
          ${new Date().toISOString()}
        )
        on conflict (email) do nothing
        returning id`);
  if (added.length === 0) {
    throw new Error("An account with this email already exists.");
  }
  return user;
}

export async function verifyUser(email: string, password: string): Promise<AppUser | null> {
  const [user] = await query<AppUser & { password_hash: string }>(sql`
    select id, email, name, password_hash from users
    where email = ${email.trim().toLowerCase()}`);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) return null;
  return { id: user.id, email: user.email, name: user.name };
}
