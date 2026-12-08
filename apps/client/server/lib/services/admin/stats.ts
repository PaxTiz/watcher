import type { AdminDailySeries, AdminStatsResource } from "@watcher/common";
import { adminStats, dailyStats } from "@watcher/database";

import { AbstractService } from "#framework";
import { services } from "#framework/server";
import { public_image_url } from "#server/utils/images";
import { TRACKED_PAGES } from "#shared/validators/usage";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const PERIOD_DAYS = 30;
const MOST_FOLLOWED_LIMIT = 5;
const SERVICES = ["youtube", "twitch"] as const;

const last_days = (count: number) => {
  const today = Math.floor(Date.now() / DAY) * DAY;
  return Array.from({ length: count }, (_, index) =>
    new Date(today - (count - 1 - index) * DAY).toISOString().slice(0, 10),
  );
};

export default class AdminStatsService extends AbstractService {
  async dashboard(): Promise<AdminStatsResource> {
    const days = last_days(PERIOD_DAYS);
    const since = days[0]!;

    const [totals, signups, inserted, daily, most_followed, health] = await Promise.all([
      adminStats.snapshot(),
      adminStats.signups_by_day({ since }),
      adminStats.videos_inserted_by_day({ since }),
      dailyStats.find_since({ since, prefixes: ["users.active_", "playback.", "pageviews."] }),
      adminStats.find_most_followed({ limit: MOST_FOLLOWED_LIMIT }),
      services.admin.sync.health({
        since_hour: new Date((Math.floor(Date.now() / HOUR) - 1) * HOUR).toISOString(),
        take_rate_limit: false,
      }),
    ]);

    const index = new Map(days.map((day, position) => [day, position]));

    const series = (
      keys: ReadonlyArray<string>,
      rows: Array<{ day: string; key: string; value: number }>,
      empty: 0 | null = 0,
    ): AdminDailySeries => {
      const result = Object.fromEntries(
        keys.map((key) => [key, Array.from({ length: days.length }, () => empty)]),
      ) as AdminDailySeries;

      for (const row of rows) {
        const position = index.get(row.day);
        if (position !== undefined && result[row.key]) {
          result[row.key]![position] = row.value;
        }
      }

      return result;
    };

    const daily_series = (prefix: string, keys: ReadonlyArray<string>, empty: 0 | null = 0) =>
      series(
        keys,
        daily
          .filter((row) => row.name.startsWith(prefix))
          .map((row) => ({ day: row.day, key: row.name.slice(prefix.length), value: row.value })),
        empty,
      );

    const watch_seconds = daily_series("playback.seconds.", SERVICES);

    return {
      totals,
      days,
      signups: series(
        ["users"],
        signups.map((row) => ({ ...row, key: "users" })),
      ),
      videos_inserted: series(
        SERVICES,
        inserted.map((row) => ({ ...row, key: row.service })),
      ),
      active_users: daily_series("users.active_", ["1d", "7d", "30d"], null),
      playback_started: daily_series("playback.started.", SERVICES),
      playback_completed: daily_series("playback.completed.", SERVICES),
      watch_minutes: Object.fromEntries(
        Object.entries(watch_seconds).map(([key, values]) => [
          key,
          values.map((value) => Math.round((value ?? 0) / 60)),
        ]),
      ),
      pageviews: daily_series("pageviews.", TRACKED_PAGES),
      most_followed: most_followed.map((channel) => ({
        ...channel,
        logo: public_image_url(channel.logo),
      })),
      alerts: health.alerts,
    };
  }
}
