import type { SubscriptionType, VideoContentType, VideoPalette } from "@watcher/common";

import type { VideoDurationFilter } from "./videos";

export type AdminVideoRow = {
  id: string;
  service: SubscriptionType;
  service_id: string;
  title: string;
  duration: number;
  content_type: VideoContentType;
  thumbnail_small: string;
  created_at: string;
  last_synced_at: string;
  checked_at: string | null;
  channel_id: string;
  channel_name: string;
  channel_logo: string;
};

export type FindAllInput = {
  query?: string;
  service?: SubscriptionType;
  subscription_id?: string;
  content_type?: VideoContentType;
  duration?: VideoDurationFilter;
  page: number;
  per_page: number;
};
export type FindAllOutput = { items: Array<AdminVideoRow>; has_more: boolean };

export type FindOneInput = { id: string };
export type FindOneOutput =
  | (AdminVideoRow & {
      description: string;
      url: string;
      thumbnail_large: string;
      palette: VideoPalette | null;
    })
  | undefined;

export type FindGuestsInput = { video_id: string };
export type FindGuestsOutput = Array<{
  key: string;
  subscription_id: string | null;
  name: string | null;
  logo: string | null;
}>;

export type CountUsageInput = { video_id: string };
export type CountUsageOutput = { started: number; watched: number; hidden: number };
