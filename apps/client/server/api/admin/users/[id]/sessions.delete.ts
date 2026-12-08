import { defineRoute } from "#framework";
import { services } from "#framework/server";
import { require_admin, require_recent_authentication } from "#server/utils/session";
import { adminValidatorsSchema } from "#shared/validators/admin";

export default defineRoute({
  params: adminValidatorsSchema.user.params,

  async handler(event, { params }) {
    const admin = require_admin(event);

    await require_recent_authentication(event);

    await services.admin.users.revoke_sessions(admin, params.id);
  },
});
