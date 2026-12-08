import type { RepositoryContext } from "../src/database";

export type DailyStatValue = { name: string; value: number };

export type AddInput = { day: string; values: Array<DailyStatValue>; options?: RepositoryContext };
export type AddOutput = void;

export type SetInput = { day: string; values: Array<DailyStatValue>; options?: RepositoryContext };
export type SetOutput = void;

export type FindSinceInput = { since: string; prefixes: Array<string> };
export type FindSinceOutput = Array<{ day: string } & DailyStatValue>;
