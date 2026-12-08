import { sql } from "kysely";

import type {
  CountUsageInput,
  CountUsageOutput,
  FindAllInput,
  FindAllOutput,
  FindGuestsInput,
  FindGuestsOutput,
  FindOneInput,
  FindOneOutput,
} from "../../types/admin_videos";
import { useDatabase } from "../database";
import { matches_video_search, video_search_score } from "../queries";

const select_videos = () =>
  useDatabase()
    .selectFrom("videos")
    .innerJoin("subscriptions", (join) =>
      join
        .onRef("subscriptions.service_id", "=", "videos.subscription_id")
        .onRef("subscriptions.service", "=", "videos.service"),
    )
    .select([
      "videos.id",
      "videos.service",
      "videos.service_id",
      "videos.title",
      "videos.duration",
      "videos.content_type",
      "videos.thumbnail_small",
      "videos.created_at",
      "videos.last_synced_at",
      "videos.checked_at",
      "subscriptions.id as channel_id",
      "subscriptions.name as channel_name",
      "subscriptions.logo as channel_logo",
    ]);

export async function find_all({
  query,
  service,
  subscription_id,
  content_type,
  duration,
  page,
  per_page,
}: FindAllInput): Promise<FindAllOutput> {
  const rows = await select_videos()
    .$if(!!query, (qb) =>
      qb.where(matches_video_search(query!)).orderBy(video_search_score(query!), "desc"),
    )
    .$if(!!service, (qb) => qb.where("videos.service", "=", service!))
    .$if(!!subscription_id, (qb) => qb.where("subscriptions.id", "=", subscription_id!))
    .$if(!!content_type, (qb) => qb.where("videos.content_type", "=", content_type!))
    .$if(duration === "less_than_10_minutes", (qb) => qb.where("videos.duration", "<=", 60 * 10))
    .$if(duration === "between_10_30_minutes", (qb) =>
      qb.where("videos.duration", ">", 60 * 10).where("videos.duration", "<=", 60 * 30),
    )
    .$if(duration === "between_30_60_minutes", (qb) =>
      qb.where("videos.duration", ">", 60 * 30).where("videos.duration", "<=", 60 * 60),
    )
    .$if(duration === "greater_than_1_hour", (qb) => qb.where("videos.duration", ">=", 60 * 60))
    .orderBy("videos.created_at", "desc")
    .orderBy("videos.id", "desc")
    .limit(per_page + 1)
    .offset((page - 1) * per_page)
    .execute();

  return { items: rows.slice(0, per_page), has_more: rows.length > per_page };
}

export async function find_one({ id }: FindOneInput): Promise<FindOneOutput> {
  return select_videos()
    .select(["videos.description", "videos.url", "videos.thumbnail_large", "videos.palette"])
    .where("videos.id", "=", id)
    .executeTakeFirst();
}

export async function find_guests({ video_id }: FindGuestsInput): Promise<FindGuestsOutput> {
  return useDatabase()
    .selectFrom("videos_guests")
    .leftJoin("subscriptions", "subscriptions.id", "videos_guests.subscription_id")
    .select([
      "videos_guests.key",
      "videos_guests.subscription_id",
      "subscriptions.name",
      "subscriptions.logo",
    ])
    .where("videos_guests.video_id", "=", video_id)
    .orderBy("videos_guests.key")
    .execute();
}

export async function count_usage({ video_id }: CountUsageInput): Promise<CountUsageOutput> {
  const [progressions, hidden] = await Promise.all([
    useDatabase()
      .selectFrom("users_videos_progression")
      .innerJoin("videos", "videos.id", "users_videos_progression.video_id")
      .select([
        sql<number>`(count(*) FILTER (WHERE users_videos_progression.position < videos.duration))::int`.as(
          "started",
        ),
        sql<number>`(count(*) FILTER (WHERE users_videos_progression.position >= videos.duration))::int`.as(
          "watched",
        ),
      ])
      .where("users_videos_progression.video_id", "=", video_id)
      .executeTakeFirstOrThrow(),
    useDatabase()
      .selectFrom("hidden_users_videos")
      .select(sql<number>`count(*)::int`.as("hidden"))
      .where("video_id", "=", video_id)
      .executeTakeFirstOrThrow(),
  ]);

  return { ...progressions, ...hidden };
}
