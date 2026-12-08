import type { AdminRequestsResource, AdminSyncResource } from "@watcher/common";

import type { AdminValidators } from "#shared/validators/admin";

export type RequestsPeriod = AdminValidators["sync_requests"]["query"]["period"];

export const useAdminSync = () =>
  useAppFetch<AdminSyncResource>("/api/admin/sync", { key: "admin.sync" });

export const useAdminSyncRequests = (period: Ref<RequestsPeriod>) =>
  useAppFetch<AdminRequestsResource>("/api/admin/sync/requests", {
    key: computed(() => `admin.sync.requests.${period.value}`),
    query: { period },
  });
