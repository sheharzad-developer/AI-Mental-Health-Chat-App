import { existsSync, mkdirSync } from "node:fs";
import type { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Database } from "@/lib/db";
import type { Statement } from "@/lib/db/statement";

/** Keeps everything in one file, using the SQLite that is part of Node. */
export function openSqlite(): Database {
  const { db, file, temporary } = openFile();
  const run = ({ parts, values }: Statement) => db.prepare(parts.join("?")).all(...values);

  // Each call runs from start to finish without waiting for anything, so visits
  // that overlap can't end up inside each other's transaction.
  const allOrNothing = (work: () => void) => {
    db.exec("begin immediate");
    try {
      work();
      db.exec("commit");
    } catch (e) {
      db.exec("rollback");
      throw e;
    }
  };

  return {
    temporary,
    // Deleting the file is how you start over. Without this check the app would
    // carry on with the deleted one until it was restarted.
    isOpen: () => existsSync(/* turbopackIgnore: true */ file),
    setUp: async (script) => allOrNothing(() => db.exec(script)),
    // Rows are copied into ordinary objects, the only kind React sends to the browser.
    query: async (statement) => run(statement).map((row) => ({ ...row })),
    transaction: async (statements) => allOrNothing(() => statements.forEach(run)),
  };
}

function openFile(): { db: DatabaseSync; file: string; temporary: boolean } {
  const folder = process.env.DATA_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), ".data");
  try {
    return { ...openIn(folder), temporary: false };
  } catch (e) {
    console.warn(
      `[db] Can't keep data in ${folder} (${e instanceof Error ? e.message : e}). ` +
        "Using a temporary folder, so accounts and chats will disappear after a while. " +
        "Set DATABASE_URL to a Postgres database to keep them.",
    );
    return { ...openIn(path.join(tmpdir(), "auraai")), temporary: true };
  }
}

function openIn(folder: string): { db: DatabaseSync; file: string } {
  // Asked for at run time, so an older Node gets a clear message instead of failing to start.
  const sqlite = process.getBuiltinModule("node:sqlite");
  if (!sqlite) {
    throw new Error("this version of Node has no SQLite, 22.13 or newer is needed");
  }
  // Chats are private, so only the account running the app may look inside.
  mkdirSync(/* turbopackIgnore: true */ folder, { recursive: true, mode: 0o700 });
  const file = path.join(/* turbopackIgnore: true */ folder, "auraai.db");
  const db = new sqlite.DatabaseSync(file);
  // Wait while another process is writing. Setting the version is a real write, so it
  // fails here and now if the file can only be read.
  db.exec("pragma busy_timeout = 5000; pragma user_version = 1");
  return { db, file };
}
