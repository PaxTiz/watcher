import type { CredentialsType, UserRole } from "@watcher/common";

import type { RepositoryContext } from "../src/database";

export type AdminUserRow = {
  id: string;
  name: string;
  role: UserRole;
  is_onboarded: boolean;
  created_at: string;
  last_login_at: string;
  last_seen_at: string | null;
  google_id: string | null;
  google_invalid_at: Date | null;
  twitch_id: string | null;
  twitch_invalid_at: Date | null;
  subscriptions_count: number;
};

export type FindAllInput = {
  query?: string;
  role?: UserRole;
  integration?: CredentialsType | "without";
  is_onboarded?: boolean;
  page: number;
  per_page: number;
};
export type FindAllOutput = { items: Array<AdminUserRow>; total: number };

export type FindOneInput = { id: string };
export type FindOneOutput = AdminUserRow | undefined;

export type FindCredentialsInput = { user_id: string };
export type FindCredentialsOutput = Array<{
  service: CredentialsType;
  service_id: string;
  invalid_at: Date | null;
  next_sync_at: string | null;
  refresh_token_expires_at: Date | null;
}>;

export type CountUsageInput = { user_id: string };
export type CountUsageOutput = {
  subscriptions: number;
  favorites: number;
  hidden_channels: number;
  hidden_videos: number;
  started_videos: number;
  watched_videos: number;
};

export type UpdateRoleInput = { id: string; role: UserRole; options?: RepositoryContext };
export type UpdateRoleOutput = void;
