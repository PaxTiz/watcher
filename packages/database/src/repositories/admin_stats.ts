import type { SubscriptionType } from "@watcher/common";
import { sql } from "kysely";

import type {
  CountByDayInput,
  FindMostFollowedInput,
  FindMostFollowedOutput,
  SignupsByDayOutput,
  SnapshotOutput,
  VideosInsertedByDayOutput,
} from "../../types/admin_stats";
import { useDatabase } from "../database";

const by_service = (rows: Array<{ service: SubscriptionType; count: number }>) => ({
  youtube: rows.find((row) => row.service === "youtube")?.count ?? 0,
  twitch: rows.find((row) => row.service === "twitch")?.count ?? 0,
});

export async function snapshot(): Promise<SnapshotOutput> {
  const active = (days: number) =>
    sql<number>`(count(*) FILTER (WHERE last_seen_at > now() - make_interval(days => ${days})))::int`;

  const [users, channels, videos] = await Promise.all([
    useDatabase()
      .selectFrom("users")
      .select([
        sql<number>`count(*)::int`.as("users_total"),
        sql<number>`(count(*) FILTER (WHERE is_onboarded))::int`.as("users_onboarded"),
        active(1).as("users_active_1d"),
        active(7).as("users_active_7d"),
        active(30).as("users_active_30d"),
      ])
      .executeTakeFirstOrThrow(),
    useDatabase()
      .selectFrom("subscriptions")
      .select(["service", sql<number>`count(*)::int`.as("count")])
      .groupBy("service")
      .execute(),
    useDatabase()
      .selectFrom("videos")
      .select(["service", sql<number>`count(*)::int`.as("count")])
      .groupBy("service")
      .execute(),
  ]);

  return { ...users, channels: by_service(channels), videos: by_service(videos) };
}

export async function signups_by_day({ since }: CountByDayInput): Promise<SignupsByDayOutput> {
  return useDatabase()
    .selectFrom("users")
    .select([
      sql<string>`to_char(date_trunc('day', created_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD')`.as(
        "day",
      ),
      sql<number>`count(*)::int`.as("value"),
    ])
    .where("created_at", ">=", since)
    .groupBy("day")
    .orderBy("day")
    .execute();
}

export async function videos_inserted_by_day({
  since,
}: CountByDayInput): Promise<VideosInsertedByDayOutput> {
  return useDatabase()
    .selectFrom("videos")
    .select([
      sql<string>`to_char(date_trunc('day', inserted_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD')`.as(
        "day",
      ),
      "service",
      sql<number>`count(*)::int`.as("value"),
    ])
    .where("inserted_at", ">=", since)
    .groupBy(["day", "service"])
    .orderBy("day")
    .execute();
}

export async function find_most_followed({
  limit,
}: FindMostFollowedInput): Promise<FindMostFollowedOutput> {
  return useDatabase()
    .selectFrom("subscriptions")
    .innerJoin("user_subscriptions", "user_subscriptions.subscription_id", "subscriptions.id")
    .select([
      "subscriptions.id",
      "subscriptions.service",
      "subscriptions.name",
      "subscriptions.logo",
      sql<number>`count(*)::int`.as("followers"),
    ])
    .groupBy("subscriptions.id")
    .orderBy("followers", "desc")
    .orderBy("subscriptions.name")
    .limit(limit)
    .execute();
}
