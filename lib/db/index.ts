import "server-only";
import { openPostgres } from "@/lib/db/postgres";
import { DOCTORS, TABLES } from "@/lib/db/schema";
import { openSqlite } from "@/lib/db/sqlite";
import { insertInto, sql, type Statement } from "@/lib/db/statement";

export { insertInto, sql };

/**
 * The app's own database. There is nothing to set up: everything is kept in one
 * file, .data/auraai.db, and the tables are made the first time they're needed.
 *
 * Hosts that don't keep files between visits, like Vercel, need DATABASE_URL to
 * point at a Postgres database instead. The same SQL runs on both.
 */
export type Database = {
  /** True when this host will lose the data after a while. */
  temporary: boolean;
  /** False once the data is gone and the database has to be made again. */
  isOpen(): boolean;
  /** Runs a script without values in it, all of it or nothing. */
  setUp(script: string): Promise<void>;
  query(statement: Statement): Promise<object[]>;
  /** Runs all of the statements or, if one fails, none of them. */
  transaction(statements: Statement[]): Promise<void>;
};

/** What to tell a visitor when the database fails. The details go to the server's log. */
export const DB_UNAVAILABLE = "The database is temporarily unavailable. Please try again shortly.";

export function query<Row extends object>(statement: Statement): Promise<Row[]> {
  return attempt((db) => db.query(statement)) as Promise<Row[]>;
}

export function transaction(statements: Statement[]): Promise<void> {
  return attempt((db) => db.transaction(statements));
}

/** Whether accounts made here will be gone after a while, so people can be told. */
export async function isTemporary(): Promise<boolean> {
  if (process.env.DATABASE_URL) return false;
  return attempt(async (db) => db.temporary).catch(() => false);
}

async function attempt<T>(work: (db: Database) => Promise<T>): Promise<T> {
  try {
    return await work(await connect());
  } catch (e) {
    console.error("[db]", e);
    throw new Error(DB_UNAVAILABLE, { cause: e });
  }
}

// Next loads this file more than once: for pages, for API routes, and again after
// each edit in development. They all share the one connection kept here.
const shared = globalThis as { auraaiDb?: Promise<Database> };

async function connect(): Promise<Database> {
  const current = (shared.auraaiDb ??= start());
  const db = await current;
  if (db.isOpen()) return db;
  if (shared.auraaiDb === current) shared.auraaiDb = start();
  return connect();
}

function start(): Promise<Database> {
  const starting = open();
  // Forget a failed start, so the next visit tries again.
  starting.catch(() => {
    if (shared.auraaiDb === starting) shared.auraaiDb = undefined;
  });
  return starting;
}

async function open(): Promise<Database> {
  const url = process.env.DATABASE_URL;
  const db = url ? await openPostgres(url) : openSqlite();
  await db.setUp(TABLES);
  const known = await db.query(sql`select id from doctors limit 1`);
  if (known.length === 0) await db.query(insertInto("doctors", DOCTORS));
  return db;
}
