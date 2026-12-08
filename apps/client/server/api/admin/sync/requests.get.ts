import { defineRoute } from "#framework";
import { services } from "#framework/server";
import { require_admin } from "#server/utils/session";
import { adminValidatorsSchema } from "#shared/validators/admin";

const PERIOD_HOURS = { "24h": 24, "7d": 24 * 7 } as const;

export default defineRoute({
  query: adminValidatorsSchema.sync_requests.query,

  async handler(event, { query }) {
    require_admin(event);

    return services.admin.sync.requests(PERIOD_HOURS[query.period]);
  },
});
