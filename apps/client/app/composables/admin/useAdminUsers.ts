import type { AdminUserListItemResource, AdminUserResource, Paginated } from "@watcher/common";

import type { AdminValidators } from "#shared/validators/admin";

export type AdminUsersQuery = AdminValidators["users_list"]["query"];

export const ADMIN_USERS_PER_PAGE = 25;

export const useAdminUsers = (query: Ref<AdminUsersQuery>) =>
  useAppFetch<Paginated<AdminUserListItemResource>>("/api/admin/users", {
    key: computed(() => `admin.users.${JSON.stringify(query.value)}`),
    query,
  });

export const useAdminUser = (id: MaybeRefOrGetter<string>) =>
  useAppFetch<AdminUserResource>(() => `/api/admin/users/${toValue(id)}`, {
    key: computed(() => `admin.users.${toValue(id)}`),
  });
