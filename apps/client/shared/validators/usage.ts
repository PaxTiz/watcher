import { z } from "zod/mini";

import { type InferValidators, defineValidator } from "#framework/client";

export const TRACKED_PAGES = ["home", "videos", "video", "channel", "settings"] as const;

export const usageValidatorsSchema = defineValidator({
  pageview: {
    body: z.object({
      page: z.enum(TRACKED_PAGES),
    }),
  },
});

export type UsageValidators = InferValidators<typeof usageValidatorsSchema>;
