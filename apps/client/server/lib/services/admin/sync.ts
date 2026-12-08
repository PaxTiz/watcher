import type {
  AdminRequestsResource,
  AdminSyncResource,
  SyncAlert,
  SyncHealthResource,
} from "@watcher/common";
import { adminSync, externalRequests, subscriptionsSync, videos } from "@watcher/database";

import { AbstractService } from "#framework";
import { useTwitch } from "#server/lib/twitch";
import { public_image_url } from "#server/utils/images";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const MAX_LAG_SECONDS = 60 * 60;
const MAX_FAILING_RATIO = 0.05;
const MIN_RATE_LIMIT_RATIO = 0.1;

const YOUTUBE_DAILY_QUOTA = 10_000;
const MAX_YOUTUBE_QUOTA_RATIO = 0.8;
const YOUTUBE_QUOTA_PREFIX = "youtube.data.";

const FAILING_CHANNELS_LIMIT = 50;
const USER_SYNCS_LIMIT = 20;

const pacific_hour = (date: Date) =>
  Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      hour: "numeric",
      hourCycle: "h23",
    }).format(date),
  );

const pacific_day_start = () => {
  const [year, month, day] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" })
    .format(new Date())
    .split("-")
    .map(Number);

  const candidates = [7, 8].map((hour) => new Date(Date.UTC(year!, month! - 1, day!, hour)));

  return candidates.find((date) => pacific_hour(date) === 0)!.toISOString();
};

const hour_start = (hours_ago: number) =>
  new Date((Math.floor(Date.now() / HOUR) - hours_ago) * HOUR).toISOString();

const days_ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();

const ratio = (count: number, total: number) => (total > 0 ? count / total : 0);

export default class AdminSyncService extends AbstractService {
  async health({
    since_hour,
    take_rate_limit,
  }: {
    since_hour: string;
    take_rate_limit: boolean;
  }): Promise<SyncHealthResource> {
    const [feeds, lives, unchecked_vods, requests_rows, youtube_day_requests] = await Promise.all([
      subscriptionsSync.stats({ service: "youtube" }),
      subscriptionsSync.stats({ service: "twitch" }),
      videos.count_unchecked({
        service: "twitch",
        created_before: days_ago(6),
        checked_before: days_ago(2),
      }),
      externalRequests.totals({ since: since_hour }),
      externalRequests.totals({ since: pacific_day_start() }),
    ]);

    const youtube_quota_used = youtube_day_requests
      .filter((row) => row.name.startsWith(YOUTUBE_QUOTA_PREFIX))
      .reduce((total, row) => total + row.requests, 0);

    const twitch = useTwitch();
    const rate_limit = {
      limit: twitch.rate_limit?.limit ?? null,
      lowest_remaining: take_rate_limit
        ? twitch.take_lowest_remaining()
        : (twitch.rate_limit?.remaining ?? null),
    };

    const feeds_failing = ratio(feeds.failing, feeds.scheduled);
    const lives_failing = ratio(lives.failing, lives.scheduled);

    const alerts = [
      feeds.lag_seconds > MAX_LAG_SECONDS && "youtube_feeds_lagging",
      feeds_failing > MAX_FAILING_RATIO && "youtube_feeds_failing",
      lives.lag_seconds > MAX_LAG_SECONDS && "twitch_lives_lagging",
      lives_failing > MAX_FAILING_RATIO && "twitch_lives_failing",
      unchecked_vods > 0 && "twitch_expire_lagging",
      rate_limit.limit !== null &&
        rate_limit.lowest_remaining !== null &&
        rate_limit.lowest_remaining < rate_limit.limit * MIN_RATE_LIMIT_RATIO &&
        "twitch_rate_limited",
      youtube_quota_used > YOUTUBE_DAILY_QUOTA * MAX_YOUTUBE_QUOTA_RATIO && "youtube_quota_low",
    ].filter((alert): alert is SyncAlert => !!alert);

    return {
      youtube: {
        feeds: { ...feeds, failing_ratio: feeds_failing },
        quota: { used: youtube_quota_used, limit: YOUTUBE_DAILY_QUOTA },
      },
      twitch: { lives: { ...lives, failing_ratio: lives_failing }, unchecked_vods, rate_limit },
      requests: Object.fromEntries(requests_rows.map(({ name, ...counts }) => [name, counts])),
      alerts,
    };
  }

  async overview(): Promise<AdminSyncResource> {
    const [health, failing_channels, user_syncs] = await Promise.all([
      this.health({ since_hour: hour_start(1), take_rate_limit: false }),
      adminSync.find_failing_subscriptions({ limit: FAILING_CHANNELS_LIMIT }),
      adminSync.find_user_syncs({ limit: USER_SYNCS_LIMIT }),
    ]);

    return {
      health,
      failing_channels: failing_channels.map((channel) => ({
        ...channel,
        logo: public_image_url(channel.logo),
      })),
      user_syncs,
    };
  }

  async requests(hours: number): Promise<AdminRequestsResource> {
    const since = hour_start(hours - 1);

    const [by_hour, by_name] = await Promise.all([
      adminSync.external_requests_by_hour({ since }),
      externalRequests.totals({ since }),
    ]);

    const counts = new Map(by_hour.map(({ hour, ...row }) => [hour, row]));

    return {
      hours: Array.from({ length: hours }, (_, index) => {
        const hour = hour_start(hours - 1 - index);
        return { hour, ...(counts.get(hour) ?? { requests: 0, failures: 0, rate_limited: 0 }) };
      }),
      by_name: by_name.toSorted((a, b) => b.requests - a.requests),
    };
  }
}
