import { defineNitroPlugin } from "nitropack/runtime";

import { flush_usage_stats } from "#server/lib/usage_stats";

const FLUSH_INTERVAL = 60_000;

export default defineNitroPlugin((nitro) => {
  const interval = setInterval(() => void flush_usage_stats(), FLUSH_INTERVAL);
  interval.unref();

  nitro.hooks.hook("close", async () => {
    clearInterval(interval);
    await flush_usage_stats();
  });
});
