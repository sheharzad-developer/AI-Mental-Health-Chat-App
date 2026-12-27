import type { ClientBase, Pool } from "pg";
import type { Database } from "@/lib/db";
import type { Statement } from "@/lib/db/statement";

const MAX_CONNECTIONS = 5;

/** Any number, as long as nothing else in the database locks the same one. */
const SET_UP_LOCK = 72_427_201;

/** For hosts that don't keep files between visits. */
export async function openPostgres(url: string): Promise<Database> {
  if (!/^postgres(ql)?:\/\//.test(url)) {
    throw new Error("DATABASE_URL should start with postgres:// or postgresql://");
  }
  const { Pool } = await import("pg");
  const pool = new Pool({
    connectionString: strict(url),
    max: MAX_CONNECTIONS,
    connectionTimeoutMillis: 10_000,
    query_timeout: 10_000,
  });
  // Without a listener, a connection that breaks while unused would stop the server.
  pool.on("error", (e) => console.warn("[db] An unused connection closed:", e.message));

  return {
    temporary: false,
    isOpen: () => true,
    // One message with several statements counts as one transaction. The lock lasts
    // as long as it does, so servers starting together don't make the tables twice.
    setUp: async (script) => {
      await retry(() => pool.query(`select pg_advisory_xact_lock(${SET_UP_LOCK}); ${script}`));
    },
    query: (statement) => retry(() => run(pool, statement)),
    transaction: (statements) => retry(() => allOrNothing(pool, statements)),
  };
}

/**
 * Hosts give out addresses with sslmode=require. To pg that means verify-full, which
 * also checks who is answering, but it prints a long warning that this will change.
 * Asking for verify-full keeps the check and the log clean.
 */
function strict(url: string): string {
  if (url.includes("uselibpqcompat=")) return url;
  return url.replace(/\bsslmode=(prefer|require|verify-ca)\b/, "sslmode=verify-full");
}

async function run(on: Pool | ClientBase, { parts, values }: Statement): Promise<object[]> {
  const text = parts.reduce((before, part, i) => `${before}$${i}${part}`);
  return (await on.query(text, [...values])).rows;
}

async function allOrNothing(pool: Pool, statements: Statement[]): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("begin");
    for (const statement of statements) await run(client, statement);
    await client.query("commit");
    client.release();
  } catch (e) {
    client.release(true); // closes the connection, which undoes the unfinished work
    throw e;
  }
}

/**
 * Free databases sleep when nobody is around, and hosts pause idle servers. Both
 * leave connections that look fine but break when used. Each one that does is
 * thrown away, so keep trying until there is a new one. Rows are given their ids
 * beforehand, which means nothing can be added twice.
 */
async function retry<T>(work: () => Promise<T>): Promise<T> {
  for (let left = MAX_CONNECTIONS; ; left--) {
    try {
      return await work();
    } catch (e) {
      if (left === 0 || !isDropped(e)) throw e;
    }
  }
}

function isDropped(e: unknown): boolean {
  const { code = "", message = "" } = e as { code?: string; message?: string };
  return (
    ["ECONNRESET", "EPIPE", "57P01"].includes(code) ||
    /terminated unexpectedly|not queryable/.test(message)
  );
}
