// Weekly D1 export to the private R2 bucket under backups/ (run by the cron in worker.ts).
// D1 Time Travel (7 days free / 30 days paid) is the first line of restore; this copy is longer-lived.

export const BACKUP_TABLES = ["consultants", "availability", "suppliers", "part_offers", "rfqs", "enquiries", "deals", "audit_log"] as const;

export async function backupToR2(db: D1Database, bucket: R2Bucket, now = new Date()): Promise<string> {
  const dump: Record<string, unknown[]> = {};
  for (const table of BACKUP_TABLES) {
    dump[table] = (await db.prepare(`SELECT * FROM ${table}`).all()).results;
  }
  const key = `backups/${now.toISOString().slice(0, 10)}.json`;
  await bucket.put(key, JSON.stringify({ exportedAt: now.toISOString(), tables: dump }), {
    httpMetadata: { contentType: "application/json" },
  });
  return key;
}
