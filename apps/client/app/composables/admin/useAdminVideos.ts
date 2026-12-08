import type { AdminVideoDetailResource, AdminVideoResource, Page } from "@watcher/common";

import type { AdminValidators } from "#shared/validators/admin";

export type AdminVideosQuery = AdminValidators["videos_list"]["query"];

export const ADMIN_VIDEOS_PER_PAGE = 25;

export const useAdminVideos = (query: Ref<AdminVideosQuery>) =>
  useAppFetch<Page<AdminVideoResource>>("/api/admin/videos", {
    key: computed(() => `admin.videos.${JSON.stringify(query.value)}`),
    query,
  });

export const useAdminVideo = (id: MaybeRefOrGetter<string>) =>
  useAppFetch<AdminVideoDetailResource>(() => `/api/admin/videos/${toValue(id)}`, {
    key: computed(() => `admin.videos.${toValue(id)}`),
  });
