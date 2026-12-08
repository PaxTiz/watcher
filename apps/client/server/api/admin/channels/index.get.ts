import { defineRoute } from "#framework";
import { services } from "#framework/server";
import { require_admin } from "#server/utils/session";
import { adminValidatorsSchema } from "#shared/validators/admin";

export default defineRoute({
  query: adminValidatorsSchema.channels_list.query,

  async handler(event, { query }) {
    require_admin(event);

    return services.admin.channels.list(
      { query: query.query, service: query.service, status: query.status, sort: query.sort },
      query.page,
      query.per_page,
    );
  },
});
