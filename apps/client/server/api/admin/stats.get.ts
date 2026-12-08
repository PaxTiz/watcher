import { defineRoute } from "#framework";
import { services } from "#framework/server";
import { require_admin } from "#server/utils/session";

export default defineRoute({
  async handler(event) {
    require_admin(event);

    return services.admin.stats.dashboard();
  },
});
