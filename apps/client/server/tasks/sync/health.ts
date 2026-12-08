import { defineTask } from "nitropack/runtime";

import { useLogger } from "#framework";
import { services } from "#framework/server";
import { flush_external_requests } from "#server/lib/external_requests";

const HOUR = 60 * 60 * 1000;

// The stats are bucketed by hour and this task runs at the start of each hour
const previous_hour_start = () =>
  new Date((Math.floor(Date.now() / HOUR) - 1) * HOUR).toISOString();

export default defineTask({
  meta: {
    name: "sync:health",
    description: "Log the sync queues, external requests and quotas, warn when they fall behind",
  },

  async run() {
    await flush_external_requests();

    const result = await services.admin.sync.health({
      since_hour: previous_hour_start(),
      take_rate_limit: true,
    });
    const logger = useLogger("tasks.sync.health");

    if (result.alerts.length > 0) {
      logger.warn(result, "Sync falling behind");
    } else {
      logger.info(result, "Sync healthy");
    }

    return { result };
  },
});
