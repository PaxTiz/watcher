import { defineRoute } from "#framework";
import { services } from "#framework/server";
import { require_admin } from "#server/utils/session";
import { adminValidatorsSchema } from "#shared/validators/admin";

export default defineRoute({
  query: adminValidatorsSchema.videos_list.query,

  async handler(event, { query }) {
    require_admin(event);

    return services.admin.videos.list(
      {
        query: query.query,
        service: query.service,
        subscription_id: query.subscription_id,
        content_type: query.content_type,
        duration: query.duration,
      },
      query.page,
      query.per_page,
    );
  },
});
