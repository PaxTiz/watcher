import type { AdminChannelDetailResource, AdminChannelResource, Paginated } from "@watcher/common";

import type { AdminValidators } from "#shared/validators/admin";

export type AdminChannelsQuery = AdminValidators["channels_list"]["query"];

export const ADMIN_CHANNELS_PER_PAGE = 25;

export const useAdminChannels = (query: Ref<AdminChannelsQuery>) =>
  useAppFetch<Paginated<AdminChannelResource>>("/api/admin/channels", {
    key: computed(() => `admin.channels.${JSON.stringify(query.value)}`),
    query,
  });

export const useAdminChannel = (id: MaybeRefOrGetter<string>) =>
  useAppFetch<AdminChannelDetailResource>(() => `/api/admin/channels/${toValue(id)}`, {
    key: computed(() => `admin.channels.${toValue(id)}`),
  });
