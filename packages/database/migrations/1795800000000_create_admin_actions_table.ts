import { sql, type Kysely } from "kysely";

import { defaultUUIDV7 } from "../src/helpers";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable("admin_actions")
    .addColumn("id", "uuid", (c) => defaultUUIDV7(c.primaryKey()))
    .addColumn("admin_id", "uuid", (c) => c.references("users.id").onDelete("set null"))
    .addColumn("action", "varchar", (c) => c.notNull())
    .addColumn("target_user_id", "uuid", (c) => c.notNull())
    .addColumn("payload", "jsonb", (c) => c.notNull().defaultTo(sql`'{}'::jsonb`))
    .addColumn("created_at", "timestamptz", (c) => c.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .createIndex("admin_actions_target_user_id_idx")
    .on("admin_actions")
    .columns(["target_user_id", "created_at desc"])
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable("admin_actions").execute();
}
