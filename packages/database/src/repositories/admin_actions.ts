import type {
  CreateInput,
  CreateOutput,
  FindAllForUserInput,
  FindAllForUserOutput,
} from "../../types/admin_actions";
import { resolveDatabase, useDatabase } from "../database";

export async function create({ data, options }: CreateInput): Promise<CreateOutput> {
  await resolveDatabase(options)
    .insertInto("admin_actions")
    .values({ ...data, payload: JSON.stringify(data.payload) })
    .execute();
}

export async function find_all_for_user({
  target_user_id,
  limit,
}: FindAllForUserInput): Promise<FindAllForUserOutput> {
  return useDatabase()
    .selectFrom("admin_actions")
    .leftJoin("users", "users.id", "admin_actions.admin_id")
    .select([
      "admin_actions.id",
      "admin_actions.action",
      "admin_actions.payload",
      "admin_actions.created_at",
      "admin_actions.admin_id",
      "users.name as admin_name",
    ])
    .where("admin_actions.target_user_id", "=", target_user_id)
    .orderBy("admin_actions.created_at", "desc")
    .limit(limit)
    .execute();
}
