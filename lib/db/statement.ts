export type Value = string | number | null;

/** SQL with its values kept apart from it, so nothing a visitor types can change the SQL. */
export type Statement = { parts: readonly string[]; values: readonly Value[] };

/** Writes a statement: sql`select * from chats where id = ${id}` */
export function sql(parts: TemplateStringsArray, ...values: Value[]): Statement {
  return { parts, values };
}

/** Adds rows in one go, leaving alone any that already exist. */
export function insertInto(table: string, rows: Record<string, Value>[]): Statement {
  const columns = Object.keys(rows[0]);
  const values = rows.flatMap((row) => columns.map((column) => row[column]));
  const parts = values.map((_, i) => {
    if (i === 0) return `insert into ${table} (${columns.join(", ")}) values (`;
    return i % columns.length === 0 ? "), (" : ", ";
  });
  return { parts: [...parts, ") on conflict do nothing"], values };
}
