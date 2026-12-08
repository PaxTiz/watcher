import type { SubscriptionType } from "@watcher/common";

export type SnapshotOutput = {
  users_total: number;
  users_onboarded: number;
  users_active_1d: number;
  users_active_7d: number;
  users_active_30d: number;
  channels: Record<SubscriptionType, number>;
  videos: Record<SubscriptionType, number>;
};

export type CountByDayInput = { since: string };

export type SignupsByDayOutput = Array<{ day: string; value: number }>;

export type VideosInsertedByDayOutput = Array<{
  day: string;
  service: SubscriptionType;
  value: number;
}>;

export type FindMostFollowedInput = { limit: number };
export type FindMostFollowedOutput = Array<{
  id: string;
  service: SubscriptionType;
  name: string;
  logo: string;
  followers: number;
}>;
