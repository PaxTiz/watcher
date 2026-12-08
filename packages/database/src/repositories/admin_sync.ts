import { sql } from "kysely";

import type {
  ExternalRequestsByHourInput,
  ExternalRequestsByHourOutput,
  FindFailingSubscriptionsInput,
  FindFailingSubscriptionsOutput,
  FindUserSyncsInput,
  FindUserSyncsOutput,
} from "../../types/admin_sync";
import { useDatabase } from "../database";

export async function find_failing_subscriptions({
  limit,
}: FindFailingSubscriptionsInput): Promise<FindFailingSubscriptionsOutput> {
  return useDatabase()
    .selectFrom("subscriptions_sync")
    .innerJoin("subscriptions", "subscriptions.id", "subscriptions_sync.subscription_id")
    .select([
      "subscriptions.id",
      "subscriptions.service",
      "subscriptions.name",
      "subscriptions.slug",
      "subscriptions.logo",
      "subscriptions_sync.failures",
      "subscriptions_sync.checked_at",
      "subscriptions_sync.next_check_at",
      "subscriptions_sync.last_video_at",
    ])
    .where("subscriptions_sync.failures", ">", 0)
    .where("subscriptions_sync.next_check_at", "is not", null)
    .orderBy("subscriptions_sync.failures", "desc")
    .orderBy("subscriptions_sync.checked_at", "desc")
    .limit(limit)
    .execute();
}

export async function find_user_syncs({ limit }: FindUserSyncsInput): Promise<FindUserSyncsOutput> {
  return useDatabase()
    .selectFrom("user_syncs")
    .innerJoin("users", "users.id", "user_syncs.user_id")
    .select([
      "user_syncs.user_id",
      "users.name",
      "user_syncs.started_at",
      "user_syncs.finished_at",
      "user_syncs.error",
    ])
    .orderBy(sql`user_syncs.finished_at IS NULL`, "desc")
    .orderBy("user_syncs.started_at", "desc")
    .limit(limit)
    .execute();
}

export async function external_requests_by_hour({
  since,
}: ExternalRequestsByHourInput): Promise<ExternalRequestsByHourOutput> {
  const rows = await useDatabase()
    .selectFrom("external_requests")
    .select((eb) => [
      "hour",
      eb.fn.sum<string>("requests").as("requests"),
      eb.fn.sum<string>("failures").as("failures"),
      eb.fn.sum<string>("rate_limited").as("rate_limited"),
    ])
    .where("hour", ">=", since)
    .groupBy("hour")
    .orderBy("hour")
    .execute();

  return rows.map((row) => ({
    hour: new Date(row.hour).toISOString(),
    requests: Number(row.requests),
    failures: Number(row.failures),
    rate_limited: Number(row.rate_limited),
  }));
}
