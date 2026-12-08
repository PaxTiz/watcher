import { sql } from "kysely";

import type {
  AddInput,
  AddOutput,
  FindSinceInput,
  FindSinceOutput,
  SetInput,
  SetOutput,
} from "../../types/daily_stats";
import { resolveDatabase, useDatabase } from "../database";
import { escape_like } from "../helpers";

export async function add({ day, values, options }: AddInput): Promise<AddOutput> {
  if (values.length === 0) {
    return;
  }

  await resolveDatabase(options)
    .insertInto("daily_stats")
    .values(values.map(({ name, value }) => ({ day, name, value })))
    .onConflict((oc) =>
      oc.columns(["day", "name"]).doUpdateSet((eb) => ({
        value: sql<number>`daily_stats.value + ${eb.ref("excluded.value")}`,
      })),
    )
    .execute();
}

export async function set({ day, values, options }: SetInput): Promise<SetOutput> {
  if (values.length === 0) {
    return;
  }

  await resolveDatabase(options)
    .insertInto("daily_stats")
    .values(values.map(({ name, value }) => ({ day, name, value })))
    .onConflict((oc) =>
      oc.columns(["day", "name"]).doUpdateSet((eb) => ({ value: eb.ref("excluded.value") })),
    )
    .execute();
}

export async function find_since({ since, prefixes }: FindSinceInput): Promise<FindSinceOutput> {
  if (prefixes.length === 0) {
    return [];
  }

  const rows = await useDatabase()
    .selectFrom("daily_stats")
    .select([sql<string>`to_char(day, 'YYYY-MM-DD')`.as("day"), "name", "value"])
    .where("day", ">=", since)
    .where((eb) => eb.or(prefixes.map((prefix) => eb("name", "like", `${escape_like(prefix)}%`))))
    .orderBy("day")
    .execute();

  return rows.map((row) => ({ day: row.day, name: row.name, value: Number(row.value) }));
}
