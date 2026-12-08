import type { SessionLoginWith } from "@watcher/common";

import type { DatabaseSchema, RepositoryContext } from "../src/database";

export type CreateData = {
  user_id: string;
  login_with: SessionLoginWith;
  login_with_id: string;
  user_agent: string | null;
  expires_at: string;
};
export type CreateInput = { data: CreateData; options?: RepositoryContext };
export type CreateOutput = Pick<DatabaseSchema["sessions"], "id">;

export type FindActiveWithUserInput = { id: string };
export type FindActiveWithUserOutput =
  | (Pick<DatabaseSchema["sessions"], "login_with" | "login_with_id"> &
      DatabaseSchema["users"] & {
        session_last_seen_at: DatabaseSchema["sessions"]["last_seen_at"];
        google_id: string | null;
        twitch_id: string | null;
        google_invalid_at: DatabaseSchema["credentials"]["invalid_at"];
        twitch_invalid_at: DatabaseSchema["credentials"]["invalid_at"];
      })
  | undefined;

export type FindAllActiveByUserInput = { user_id: string };
export type FindAllActiveByUserOutput = Array<
  Pick<
    DatabaseSchema["sessions"],
    "id" | "login_with" | "user_agent" | "created_at" | "last_seen_at"
  >
>;

export type FindAuthenticatedAtInput = { id: string };
export type FindAuthenticatedAtOutput =
  | Pick<DatabaseSchema["sessions"], "authenticated_at">
  | undefined;

export type TouchInput = { id: string; user_id: string; options?: RepositoryContext };
export type TouchOutput = void;

export type MarkAuthenticatedInput = { id: string; options?: RepositoryContext };
export type MarkAuthenticatedOutput = void;

export type RemoveInput = { id: string; user_id?: string; options?: RepositoryContext };
export type RemoveOutput = boolean;

export type RemoveAllByUserInput = {
  user_id: string;
  except_id?: string;
  options?: RepositoryContext;
};
export type RemoveAllByUserOutput = void;

export type RemoveByLoginMethodInput = {
  user_id: string;
  login_with: SessionLoginWith;
  login_with_id: string;
  except_id?: string;
  options?: RepositoryContext;
};
export type RemoveByLoginMethodOutput = void;

export type RemoveExpiredInput = { options?: RepositoryContext };
export type RemoveExpiredOutput = number;
