import { defineRoute } from "#framework";
import { services } from "#framework/server";
import { require_admin } from "#server/utils/session";
import { adminValidatorsSchema } from "#shared/validators/admin";

export default defineRoute({
  params: adminValidatorsSchema.channel.params,

  async handler(event, { params }) {
    require_admin(event);

    return services.admin.channels.find(params.id);
  },
});
