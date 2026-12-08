import type { CredentialsType } from "../types/credentials";
import type { VideoPalette } from "../types/palette";
import type { SessionLoginWith } from "../types/sessions";
import type { SubscriptionType } from "../types/subscriptions";
import type { AdminAction, UserRole } from "../types/users";
import type { VideoContentType } from "../types/videos";
import type { PasskeyResource } from "./users";

export type SyncAlert =
  | "youtube_feeds_lagging"
  | "youtube_feeds_failing"
  | "twitch_lives_lagging"
  | "twitch_lives_failing"
  | "twitch_expire_lagging"
  | "twitch_rate_limited"
  | "youtube_quota_low";

export type SyncQueueStats = {
  scheduled: number;
  due: number;
  failing: number;
  failing_ratio: number;
  websub_active: number;
  lag_seconds: number;
};

export type SyncHealthResource = {
  youtube: {
    feeds: SyncQueueStats;
    quota: { used: number; limit: number };
  };
  twitch: {
    lives: SyncQueueStats;
    unchecked_vods: number;
    rate_limit: { limit: number | null; lowest_remaining: number | null };
  };
  requests: Record<string, { requests: number; failures: number; rate_limited: number }>;
  alerts: Array<SyncAlert>;
};

export type AdminFailingChannelResource = {
  id: string;
  service: SubscriptionType;
  name: string;
  slug: string;
  logo: string;
  failures: number;
  checked_at: string | null;
  next_check_at: string | null;
  last_video_at: string | null;
};

export type AdminUserSyncResource = {
  user_id: string;
  name: string;
  started_at: string;
  finished_at: string | null;
  error: string | null;
};

export type AdminSyncResource = {
  health: SyncHealthResource;
  failing_channels: Array<AdminFailingChannelResource>;
  user_syncs: Array<AdminUserSyncResource>;
};

export type ExternalRequestsCountsResource = {
  requests: number;
  failures: number;
  rate_limited: number;
};

export type AdminRequestsResource = {
  hours: Array<{ hour: string } & ExternalRequestsCountsResource>;
  by_name: Array<{ name: string } & ExternalRequestsCountsResource>;
};

export type AdminUserIntegrationResource = { id: string; expired: boolean } | null;

export type AdminUserListItemResource = {
  id: string;
  name: string;
  role: UserRole;
  is_onboarded: boolean;
  created_at: string;
  last_login_at: string;
  last_seen_at: string | null;
  integrations: Record<CredentialsType, AdminUserIntegrationResource>;
  subscriptions_count: number;
};

export type AdminActionResource = {
  id: string;
  action: AdminAction;
  payload: Record<string, unknown>;
  created_at: string;
  admin: { id: string; name: string | null } | null;
};

export type AdminUserResource = AdminUserListItemResource & {
  credentials: Array<{
    service: CredentialsType;
    service_id: string;
    invalid_at: string | null;
    next_sync_at: string | null;
    refresh_token_expires_at: string | null;
  }>;
  passkeys: Array<PasskeyResource>;
  sessions: Array<{
    id: string;
    login_with: SessionLoginWith;
    user_agent: string | null;
    created_at: string;
    last_seen_at: string;
  }>;
  sync: AdminUserSyncResource | null;
  usage: {
    subscriptions: number;
    favorites: number;
    hidden_channels: number;
    hidden_videos: number;
    started_videos: number;
    watched_videos: number;
  };
  actions: Array<AdminActionResource>;
};

export type AdminChannelResource = {
  id: string;
  service: SubscriptionType;
  service_id: string;
  name: string;
  slug: string;
  url: string;
  logo: string;
  followers: number;
  videos: number;
  sync: {
    last_synced_at: string;
    last_video_at: string | null;
    checked_at: string | null;
    next_check_at: string | null;
    failures: number;
    websub_expires_at: string | null;
    websub_renew_at: string | null;
    live_stream_id: string | null;
    vods_due_at: string | null;
  };
};

export type AdminChannelDetailResource = AdminChannelResource & {
  latest_videos: Array<{
    id: string;
    title: string;
    thumbnail: string;
    duration: number;
    content_type: VideoContentType;
    created_at: string;
    last_synced_at: string;
  }>;
};

export type AdminVideoResource = {
  id: string;
  service: SubscriptionType;
  service_id: string;
  title: string;
  duration: number;
  content_type: VideoContentType;
  thumbnail: string;
  created_at: string;
  last_synced_at: string;
  checked_at: string | null;
  channel: { id: string; name: string; logo: string };
};

export type AdminVideoDetailResource = AdminVideoResource & {
  description: string;
  url: string;
  thumbnail_large: string;
  palette: VideoPalette | null;
  guests: Array<{ key: string; channel: { id: string; name: string; logo: string } | null }>;
  usage: { started: number; watched: number; hidden: number };
};

export type AdminDailySeries = Record<string, Array<number | null>>;

export type AdminStatsResource = {
  totals: {
    users_total: number;
    users_onboarded: number;
    users_active_1d: number;
    users_active_7d: number;
    users_active_30d: number;
    channels: Record<SubscriptionType, number>;
    videos: Record<SubscriptionType, number>;
  };
  days: Array<string>;
  signups: AdminDailySeries;
  videos_inserted: AdminDailySeries;
  active_users: AdminDailySeries;
  playback_started: AdminDailySeries;
  playback_completed: AdminDailySeries;
  watch_minutes: AdminDailySeries;
  pageviews: AdminDailySeries;
  most_followed: Array<{
    id: string;
    service: SubscriptionType;
    name: string;
    logo: string;
    followers: number;
  }>;
  alerts: Array<SyncAlert>;
};
