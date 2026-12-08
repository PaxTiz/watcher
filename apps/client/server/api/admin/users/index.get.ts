import { defineRoute } from "#framework";
import { services } from "#framework/server";
import { require_admin } from "#server/utils/session";
import { adminValidatorsSchema } from "#shared/validators/admin";

export default defineRoute({
  query: adminValidatorsSchema.users_list.query,

  async handler(event, { query }) {
    require_admin(event);

    return services.admin.users.list(
      {
        query: query.query,
        role: query.role,
        integration: query.integration,
        is_onboarded: query.is_onboarded,
      },
      query.page,
      query.per_page,
    );
  },
});
