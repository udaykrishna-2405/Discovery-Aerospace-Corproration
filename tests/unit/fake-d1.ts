// Minimal D1 stand-in on Node's built-in SQLite, with the real migrations applied.
import { DatabaseSync } from "node:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function fakeD1(): { d1: D1Database; sql: DatabaseSync } {
  const sql = new DatabaseSync(":memory:");
  sql.exec("PRAGMA foreign_keys = ON");
  const dir = join(__dirname, "../../migrations");
  for (const f of readdirSync(dir).sort()) sql.exec(readFileSync(join(dir, f), "utf8"));

  const prepare = (query: string) => {
    let args: unknown[] = [];
    const stmt = {
      bind(...a: unknown[]) {
        args = a;
        return stmt;
      },
      async first<T>() {
        return (sql.prepare(query).get(...(args as never[])) ?? null) as T | null;
      },
      async run() {
        sql.prepare(query).run(...(args as never[]));
        return { success: true };
      },
      async all<T>() {
        return { results: sql.prepare(query).all(...(args as never[])) as T[] };
      },
    };
    return stmt;
  };
  const d1 = {
    prepare,
    async batch(stmts: { run: () => Promise<unknown> }[]) {
      sql.exec("BEGIN");
      try {
        for (const s of stmts) await s.run();
        sql.exec("COMMIT");
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
      return [];
    },
  } as unknown as D1Database;
  return { d1, sql };
}
