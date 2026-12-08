import { sql, type Kysely } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema.alterTable("users").addColumn("last_seen_at", "timestamptz").execute();

  await sql`
    UPDATE users SET last_seen_at = (
      SELECT max(sessions.last_seen_at) FROM sessions WHERE sessions.user_id = users.id
    )
  `.execute(db);

  await db.schema
    .createIndex("users_last_seen_at_idx")
    .on("users")
    .column("last_seen_at")
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.alterTable("users").dropColumn("last_seen_at").execute();
}
