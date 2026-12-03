import type { DatabaseSchema, RepositoryContext } from "../src/database";

export type FindByIdInput = { id: string; options?: RepositoryContext };
export type FindByIdOutput = DatabaseSchema["users"] | undefined;

export type CreateData = { name: string };
export type CreateInput = { data: CreateData; options?: RepositoryContext };
export type CreateOutput = DatabaseSchema["users"];

export type MarkAsOnboardedInput = { id: string; options?: RepositoryContext };
export type MarkAsOnboardedOutput = void;

export type RemoveInput = { id: string; options?: RepositoryContext };
export type RemoveOutput = void;
