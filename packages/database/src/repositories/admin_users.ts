import { sql } from "kysely";

import type {
  CountUsageInput,
  CountUsageOutput,
  FindAllInput,
  FindAllOutput,
  FindCredentialsInput,
  FindCredentialsOutput,
  FindOneInput,
  FindOneOutput,
  UpdateRoleInput,
  UpdateRoleOutput,
} from "../../types/admin_users";
import { resolveDatabase, useDatabase } from "../database";
import { escape_like } from "../helpers";

const select_users = () =>
  useDatabase()
    .selectFrom("users")
    .leftJoin("credentials as google", (join) =>
      join.onRef("google.user_id", "=", "users.id").on("google.service", "=", "google"),
    )
    .leftJoin("credentials as twitch", (join) =>
      join.onRef("twitch.user_id", "=", "users.id").on("twitch.service", "=", "twitch"),
    );

type UsersQuery = ReturnType<typeof select_users>;

const with_user_columns = (query: UsersQuery) =>
  query.select((eb) => [
    "users.id",
    "users.name",
    "users.role",
    "users.is_onboarded",
    "users.created_at",
    "users.last_login_at",
    "users.last_seen_at",
    "google.service_id as google_id",
    "google.invalid_at as google_invalid_at",
    "twitch.service_id as twitch_id",
    "twitch.invalid_at as twitch_invalid_at",
    eb
      .selectFrom("user_subscriptions")
      .select(sql<number>`count(*)::int`.as("count"))
      .whereRef("user_subscriptions.user_id", "=", "users.id")
      .as("subscriptions_count"),
  ]);

export async function find_all({
  query,
  role,
  integration,
  is_onboarded,
  page,
  per_page,
}: FindAllInput): Promise<FindAllOutput> {
  let base = select_users();

  if (query) {
    base = base.where(
      sql<boolean>`f_unaccent(lower(users.name)) LIKE '%' || f_unaccent(lower(${escape_like(query)})) || '%'`,
    );
  }
  if (role) {
    base = base.where("users.role", "=", role);
  }
  if (integration === "google") {
    base = base.where("google.service_id", "is not", null);
  } else if (integration === "twitch") {
    base = base.where("twitch.service_id", "is not", null);
  } else if (integration === "without") {
    base = base.where("google.service_id", "is", null).where("twitch.service_id", "is", null);
  }
  if (is_onboarded !== undefined) {
    base = base.where("users.is_onboarded", "=", is_onboarded);
  }

  const [items, total] = await Promise.all([
    with_user_columns(base)
      .orderBy("users.created_at", "desc")
      .orderBy("users.id", "desc")
      .limit(per_page)
      .offset((page - 1) * per_page)
      .execute(),
    base.select(sql<number>`count(*)::int`.as("total")).executeTakeFirstOrThrow(),
  ]);

  return { items: items as FindAllOutput["items"], total: total.total };
}

export async function find_one({ id }: FindOneInput): Promise<FindOneOutput> {
  const row = await with_user_columns(select_users().where("users.id", "=", id)).executeTakeFirst();

  return row as FindOneOutput;
}

export async function find_credentials({
  user_id,
}: FindCredentialsInput): Promise<FindCredentialsOutput> {
  return useDatabase()
    .selectFrom("credentials")
    .select(["service", "service_id", "invalid_at", "next_sync_at", "refresh_token_expires_at"])
    .where("user_id", "=", user_id)
    .orderBy("service")
    .execute();
}

export async function count_usage({ user_id }: CountUsageInput): Promise<CountUsageOutput> {
  const count = sql<number>`count(*)::int`;

  const [subscriptions, hidden_videos, progressions] = await Promise.all([
    useDatabase()
      .selectFrom("user_subscriptions")
      .select([
        count.as("subscriptions"),
        sql<number>`(count(*) FILTER (WHERE is_favorite))::int`.as("favorites"),
        sql<number>`(count(*) FILTER (WHERE is_hidden))::int`.as("hidden_channels"),
      ])
      .where("user_id", "=", user_id)
      .executeTakeFirstOrThrow(),
    useDatabase()
      .selectFrom("hidden_users_videos")
      .select(count.as("hidden_videos"))
      .where("user_id", "=", user_id)
      .executeTakeFirstOrThrow(),
    useDatabase()
      .selectFrom("users_videos_progression")
      .innerJoin("videos", "videos.id", "users_videos_progression.video_id")
      .select([
        sql<number>`(count(*) FILTER (WHERE users_videos_progression.position < videos.duration))::int`.as(
          "started_videos",
        ),
        sql<number>`(count(*) FILTER (WHERE users_videos_progression.position >= videos.duration))::int`.as(
          "watched_videos",
        ),
      ])
      .where("users_videos_progression.user_id", "=", user_id)
      .executeTakeFirstOrThrow(),
  ]);

  return { ...subscriptions, ...hidden_videos, ...progressions };
}

export async function update_role({
  id,
  role,
  options,
}: UpdateRoleInput): Promise<UpdateRoleOutput> {
  await resolveDatabase(options).updateTable("users").set({ role }).where("id", "=", id).execute();
}
