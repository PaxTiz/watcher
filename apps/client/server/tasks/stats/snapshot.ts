import { adminStats, dailyStats } from "@watcher/database";
import { defineTask } from "nitropack/runtime";

import { useLogger } from "#framework";
import { flush_usage_stats } from "#server/lib/usage_stats";

export default defineTask({
  meta: {
    name: "stats:snapshot",
    description: "Save today's totals (users, active users, channels, videos) in the daily stats",
  },

  async run() {
    await flush_usage_stats();

    const snapshot = await adminStats.snapshot();
    const day = new Date().toISOString().slice(0, 10);

    await dailyStats.set({
      day,
      values: [
        { name: "users.total", value: snapshot.users_total },
        { name: "users.onboarded", value: snapshot.users_onboarded },
        { name: "users.active_1d", value: snapshot.users_active_1d },
        { name: "users.active_7d", value: snapshot.users_active_7d },
        { name: "users.active_30d", value: snapshot.users_active_30d },
        { name: "channels.youtube", value: snapshot.channels.youtube },
        { name: "channels.twitch", value: snapshot.channels.twitch },
        { name: "videos.youtube", value: snapshot.videos.youtube },
        { name: "videos.twitch", value: snapshot.videos.twitch },
      ],
    });

    useLogger("tasks.stats.snapshot").info({ day, ...snapshot }, "Daily stats saved");

    return { result: snapshot };
  },
});
