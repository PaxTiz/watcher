import type { AdminAction } from "@watcher/common";

import type { RepositoryContext } from "../src/database";

export type CreateData = {
  admin_id: string;
  action: AdminAction;
  target_user_id: string;
  payload: Record<string, unknown>;
};
export type CreateInput = { data: CreateData; options?: RepositoryContext };
export type CreateOutput = void;

export type FindAllForUserInput = { target_user_id: string; limit: number };
export type FindAllForUserOutput = Array<{
  id: string;
  action: AdminAction;
  payload: Record<string, unknown>;
  created_at: string;
  admin_id: string | null;
  admin_name: string | null;
}>;
