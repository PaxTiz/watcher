import type { AdminStatsResource } from "@watcher/common";

export const useAdminStats = () =>
  useAppFetch<AdminStatsResource>("/api/admin/stats", { key: "admin.stats" });
