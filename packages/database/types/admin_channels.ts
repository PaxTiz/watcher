import type { SubscriptionType, VideoContentType } from "@watcher/common";

export type AdminChannelRow = {
  id: string;
  service: SubscriptionType;
  service_id: string;
  name: string;
  slug: string;
  url: string;
  logo: string;
  last_synced_at: string;
  followers: number;
  videos: number;
  last_video_at: string | null;
  checked_at: string | null;
  next_check_at: string | null;
  failures: number | null;
  websub_expires_at: string | null;
  websub_renew_at: string | null;
  live_stream_id: string | null;
  vods_due_at: string | null;
};

export type ChannelsSort = "followers" | "last_video" | "name";

export type FindAllInput = {
  query?: string;
  service?: SubscriptionType;
  status?: "failing" | "orphan";
  sort: ChannelsSort;
  page: number;
  per_page: number;
};
export type FindAllOutput = { items: Array<AdminChannelRow>; total: number };

export type FindOneInput = { id: string };
export type FindOneOutput = AdminChannelRow | undefined;

export type FindLatestVideosInput = {
  service: SubscriptionType;
  channel_id: string;
  limit: number;
};
export type FindLatestVideosOutput = Array<{
  id: string;
  title: string;
  thumbnail_small: string;
  duration: number;
  content_type: VideoContentType;
  created_at: string;
  last_synced_at: string;
}>;
