import { sql, type Kysely } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema.alterTable("videos").addColumn("inserted_at", "timestamptz").execute();

  await db.schema
    .alterTable("videos")
    .alterColumn("inserted_at", (c) => c.setDefault(sql`now()`))
    .execute();

  await db.schema
    .createIndex("videos_inserted_at_idx")
    .on("videos")
    .column("inserted_at")
    .where(sql.ref("inserted_at"), "is not", null)
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.alterTable("videos").dropColumn("inserted_at").execute();
}
