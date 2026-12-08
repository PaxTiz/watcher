import type {
  CredentialsType,
  PasskeyTransport,
  SessionLoginWith,
  SubscriptionType,
  AdminAction,
  UserRole,
  VideoContentType,
  VideoPalette,
} from "@watcher/common";
import type { ColumnType, Generated, Insertable, Selectable, Updateable } from "kysely";

export type UserTable = {
  id: Generated<string>;

  name: string;

  is_onboarded: boolean;

  role: ColumnType<UserRole, UserRole | undefined, UserRole>;

  created_at: ColumnType<string, string | undefined, never>;

  last_login_at: ColumnType<string, string | undefined, string>;

  last_seen_at: ColumnType<string | null, never, string>;
};

export type SubscriptionTable = {
  id: Generated<string>;

  service_id: string;

  service: SubscriptionType;

  name: string;

  url: string;

  logo: string;

  logo_etag: string;

  last_synced_at: string;

  slug: ColumnType<string, string, never>;
};

export type CredentialTable = {
  service: CredentialsType;

  service_id: string;

  access_token: string;

  access_token_expires_at: Date;

  refresh_token: string;

  refresh_token_expires_at: Date | null;

  user_id: string;

  invalid_at: ColumnType<Date | null, Date | null | undefined, Date | null>;

  next_sync_at: ColumnType<string | null, string | null | undefined, string | null>;
};

export type VideoTable = {
  id: Generated<string>;

  service: SubscriptionType;

  service_id: string;

  subscription_id: string;

  title: string;

  description: string;

  duration: number;

  url: string;

  thumbnail_small: string;

  thumbnail_small_etag: string;

  // Generated the first time it's displayed: empty until then
  thumbnail_large: string;

  thumbnail_large_source: string;

  // jsonb: parsed on read, written as a JSON string
  palette: ColumnType<VideoPalette | null, string | null, string | null>;

  // Generated from the title and the description: tsvector, used through search_query()
  search: ColumnType<string, never, never>;

  created_at: string;

  last_synced_at: string;

  content_type: ColumnType<VideoContentType, VideoContentType | undefined, VideoContentType>;

  checked_at: string | null;

  inserted_at: ColumnType<string | null, never, never>;
};

export type SubscriptionSyncTable = {
  subscription_id: string;

  service: SubscriptionType;

  next_check_at: string | null;

  checked_at: string | null;

  last_video_at: string | null;

  failures: ColumnType<number, number | undefined, number>;

  websub_renew_at: string | null;

  websub_expires_at: string | null;

  live_stream_id: string | null;

  vods_due_at: string | null;
};

export type UserSubscriptionTable = {
  user_id: string;

  subscription_id: string;

  is_favorite: ColumnType<boolean, boolean | undefined, boolean | undefined>;

  is_hidden: ColumnType<boolean, boolean | undefined, boolean | undefined>;
};

export type UserSyncTable = {
  user_id: string;

  started_at: ColumnType<string, string, string>;

  finished_at: string | null;

  error: string | null;
};

export type HiddenUsersVideosTable = {
  user_id: string;

  video_id: string;
};

export type VideosGuestsTable = {
  video_id: string;

  // Identifies a person whatever the way it's written ("@SuperYoutuber", "Super Youtuber")
  key: string;

  subscription_id: string;
};

export type UsersVideosProgressionTable = {
  user_id: string;

  video_id: string;

  position: number; // seconds, equals the video duration once watched

  updated_at: ColumnType<string, string | undefined, string>;
};

export type PasskeyTable = {
  id: string;

  user_id: string;

  name: string;

  public_key: string;

  counter: number;

  backed_up: boolean;

  // jsonb: parsed on read, written as a JSON string
  transports: ColumnType<Array<PasskeyTransport>, string, string>;

  aaguid: string | null;

  created_at: ColumnType<string, string | undefined, never>;

  last_used_at: ColumnType<string | null, string | undefined, string>;
};

export type SessionTable = {
  id: Generated<string>;

  user_id: string;

  login_with: SessionLoginWith;

  login_with_id: string;

  user_agent: string | null;

  created_at: ColumnType<string, string | undefined, never>;

  expires_at: ColumnType<string, string, never>;

  last_seen_at: ColumnType<string, string | undefined, string>;

  authenticated_at: ColumnType<string, string | undefined, string>;
};

export type ExternalRequestTable = {
  hour: ColumnType<string, string, never>;

  name: string;

  requests: number;

  failures: number;

  rate_limited: number;
};

export type AdminActionTable = {
  id: Generated<string>;

  admin_id: string | null;

  action: AdminAction;

  target_user_id: string;

  payload: ColumnType<Record<string, unknown>, string | undefined, never>;

  created_at: ColumnType<string, string | undefined, never>;
};

export type DailyStatTable = {
  day: string;

  name: string;

  value: ColumnType<string, number, number>;
};

export type RateLimitTable = {
  type: string;

  key: string;

  attempts: number;

  expires_at: ColumnType<string, string, string>;
};

export type WebauthnChallengeTable = {
  id: string;

  challenge: string;

  expires_at: ColumnType<string, string, never>;
};

export type DatabaseInterface = {
  users: UserTable;
  sessions: SessionTable;
  passkeys: PasskeyTable;
  subscriptions: SubscriptionTable;
  user_subscriptions: UserSubscriptionTable;
  user_syncs: UserSyncTable;
  credentials: CredentialTable;
  videos: VideoTable;
  subscriptions_sync: SubscriptionSyncTable;
  hidden_users_videos: HiddenUsersVideosTable;
  videos_guests: VideosGuestsTable;
  users_videos_progression: UsersVideosProgressionTable;
  rate_limits: RateLimitTable;
  external_requests: ExternalRequestTable;
  admin_actions: AdminActionTable;
  daily_stats: DailyStatTable;
  webauthn_challenges: WebauthnChallengeTable;
};

export type DatabaseSchema = {
  [K in keyof DatabaseInterface]: Selectable<DatabaseInterface[K]>;
};

export type DatabaseSchemaInsert = {
  [K in keyof DatabaseInterface]: Insertable<DatabaseInterface[K]>;
};

export type DatabaseSchemaUpdate = {
  [K in keyof DatabaseInterface]: Updateable<DatabaseInterface[K]>;
};
