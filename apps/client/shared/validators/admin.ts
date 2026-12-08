import { USER_ROLES } from "@watcher/common";
import { z } from "zod/mini";

import { type InferValidators, defineValidator } from "#framework/client";

import { booleanSchema, videoDurationSchema } from "./shared";

const userParams = z.object({ id: z.uuidv7() });

export const adminValidatorsSchema = defineValidator({
  sync_requests: {
    query: z.object({
      period: z._default(z.enum(["24h", "7d"]), "24h"),
    }),
  },

  users_list: {
    query: z.object({
      page: z._default(z.coerce.number().check(z.int(), z.gte(1), z.lte(10_000)), 1),
      per_page: z._default(z.coerce.number().check(z.int(), z.gte(1), z.lte(100)), 25),
      query: z.optional(z.string().check(z.maxLength(100))),
      role: z.optional(z.enum(USER_ROLES)),
      integration: z.optional(z.enum(["google", "twitch", "without"])),
      is_onboarded: z.optional(booleanSchema),
    }),
  },

  user: {
    params: userParams,
  },

  channels_list: {
    query: z.object({
      page: z._default(z.coerce.number().check(z.int(), z.gte(1), z.lte(10_000)), 1),
      per_page: z._default(z.coerce.number().check(z.int(), z.gte(1), z.lte(100)), 25),
      query: z.optional(z.string().check(z.maxLength(100))),
      service: z.optional(z.enum(["youtube", "twitch"])),
      status: z.optional(z.enum(["failing", "orphan"])),
      sort: z._default(z.enum(["followers", "last_video", "name"]), "followers"),
    }),
  },

  channel: {
    params: z.object({ id: z.uuidv7() }),
  },

  videos_list: {
    query: z.object({
      page: z._default(z.coerce.number().check(z.int(), z.gte(1), z.lte(10_000)), 1),
      per_page: z._default(z.coerce.number().check(z.int(), z.gte(1), z.lte(100)), 25),
      query: z.optional(z.string().check(z.maxLength(100))),
      service: z.optional(z.enum(["youtube", "twitch"])),
      subscription_id: z.optional(z.uuidv7()),
      content_type: z.optional(z.enum(["video", "live"])),
      duration: z.optional(videoDurationSchema),
    }),
  },

  video: {
    params: z.object({ id: z.uuidv7() }),
  },

  user_role: {
    params: userParams,
    body: z.object({
      role: z.enum(USER_ROLES),
    }),
  },
});

export type AdminValidators = InferValidators<typeof adminValidatorsSchema>;
