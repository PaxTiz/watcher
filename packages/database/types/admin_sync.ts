import type { SubscriptionType } from "@watcher/common";

import type { ExternalRequestsCounts } from "./external_requests";

export type FindFailingSubscriptionsInput = { limit: number };
export type FindFailingSubscriptionsOutput = Array<{
  id: string;
  service: SubscriptionType;
  name: string;
  slug: string;
  logo: string;
  failures: number;
  checked_at: string | null;
  next_check_at: string | null;
  last_video_at: string | null;
}>;

export type FindUserSyncsInput = { limit: number };
export type FindUserSyncsOutput = Array<{
  user_id: string;
  name: string;
  started_at: string;
  finished_at: string | null;
  error: string | null;
}>;

export type ExternalRequestsByHourInput = { since: string };
export type ExternalRequestsByHourOutput = Array<{ hour: string } & ExternalRequestsCounts>;
