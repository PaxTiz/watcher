import { defineRoute } from "#framework";
import { record_usage } from "#server/lib/usage_stats";
import { require_user } from "#server/utils/session";
import { usageValidatorsSchema } from "#shared/validators/usage";

export default defineRoute({
  body: usageValidatorsSchema.pageview.body,

  async handler(event, { body }) {
    require_user(event);

    record_usage(`pageviews.${body.page}`);
  },
});
