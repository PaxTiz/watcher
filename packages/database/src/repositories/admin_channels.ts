import { sql } from "kysely";

import type {
  FindAllInput,
  FindAllOutput,
  FindLatestVideosInput,
  FindLatestVideosOutput,
  FindOneInput,
  FindOneOutput,
} from "../../types/admin_channels";
import { useDatabase } from "../database";
import { escape_like } from "../helpers";

const select_channels = () =>
  useDatabase()
    .selectFrom("subscriptions")
    .leftJoin("subscriptions_sync", "subscriptions_sync.subscription_id", "subscriptions.id");

type ChannelsQuery = ReturnType<typeof select_channels>;

const followers = sql<number>`(
  SELECT count(*)::int FROM user_subscriptions
  WHERE user_subscriptions.subscription_id = subscriptions.id
)`;

const with_channel_columns = (query: ChannelsQuery) =>
  query.select([
    "subscriptions.id",
    "subscriptions.service",
    "subscriptions.service_id",
    "subscriptions.name",
    "subscriptions.slug",
    "subscriptions.url",
    "subscriptions.logo",
    "subscriptions.last_synced_at",
    followers.as("followers"),
    sql<number>`(
      SELECT count(*)::int FROM videos
      WHERE videos.subscription_id = subscriptions.service_id
        AND videos.service = subscriptions.service
    )`.as("videos"),
    "subscriptions_sync.last_video_at",
    "subscriptions_sync.checked_at",
    "subscriptions_sync.next_check_at",
    "subscriptions_sync.failures",
    "subscriptions_sync.websub_expires_at",
    "subscriptions_sync.websub_renew_at",
    "subscriptions_sync.live_stream_id",
    "subscriptions_sync.vods_due_at",
  ]);

export async function find_all({
  query,
  service,
  status,
  sort,
  page,
  per_page,
}: FindAllInput): Promise<FindAllOutput> {
  let base = select_channels();

  if (query) {
    base = base.where(
      sql<boolean>`(
        f_unaccent(lower(subscriptions.name)) LIKE '%' || f_unaccent(lower(${escape_like(query)})) || '%'
        OR f_unaccent(lower(${query})) <% f_unaccent(lower(subscriptions.name))
      )`,
    );
  }
  if (service) {
    base = base.where("subscriptions.service", "=", service);
  }
  if (status === "failing") {
    base = base.where("subscriptions_sync.failures", ">", 0);
  } else if (status === "orphan") {
    base = base.where(sql<boolean>`${followers} = 0`);
  }

  let listed = with_channel_columns(base);
  if (query) {
    listed = listed.orderBy(
      sql`word_similarity(f_unaccent(lower(${query})), f_unaccent(lower(subscriptions.name)))`,
      "desc",
    );
  }
  if (sort === "followers") {
    listed = listed.orderBy("followers", "desc");
  } else if (sort === "last_video") {
    listed = listed.orderBy(sql`subscriptions_sync.last_video_at DESC NULLS LAST`);
  }

  const [items, total] = await Promise.all([
    listed
      .orderBy("subscriptions.name")
      .orderBy("subscriptions.id")
      .limit(per_page)
      .offset((page - 1) * per_page)
      .execute(),
    base.select(sql<number>`count(*)::int`.as("total")).executeTakeFirstOrThrow(),
  ]);

  return { items, total: total.total };
}

export async function find_one({ id }: FindOneInput): Promise<FindOneOutput> {
  return with_channel_columns(
    select_channels().where("subscriptions.id", "=", id),
  ).executeTakeFirst();
}

export async function find_latest_videos({
  service,
  channel_id,
  limit,
}: FindLatestVideosInput): Promise<FindLatestVideosOutput> {
  return useDatabase()
    .selectFrom("videos")
    .select([
      "id",
      "title",
      "thumbnail_small",
      "duration",
      "content_type",
      "created_at",
      "last_synced_at",
    ])
    .where("service", "=", service)
    .where("subscription_id", "=", channel_id)
    .orderBy("created_at", "desc")
    .limit(limit)
    .execute();
}
