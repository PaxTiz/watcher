<script lang="ts" setup>
import {
  ADMIN_USERS_PER_PAGE,
  type AdminUsersQuery,
  useAdminUsers,
} from "~/composables/admin/useAdminUsers";

definePageMeta({ layout: "admin", middleware: "admin" });

const { t } = useI18n();
const { dates } = useFormatter();
const route = useRoute();

useMeta({ title: () => t("admin.nav.users") });

const search = ref("");
const debounced_search = refDebounced(search, 300);
const role = ref<string>();
const integration = ref<string>();
const onboarded = ref<string>();
const page = ref(Number(route.query.page) || 1);

watch([debounced_search, role, integration, onboarded], () => {
  page.value = 1;
});

const query = computed<AdminUsersQuery>(() => ({
  page: page.value,
  per_page: ADMIN_USERS_PER_PAGE,
  query: debounced_search.value.trim() || undefined,
  role: role.value as AdminUsersQuery["role"],
  integration: integration.value as AdminUsersQuery["integration"],
  is_onboarded: onboarded.value === undefined ? undefined : onboarded.value === "true",
}));

const { data: users, status } = await useAdminUsers(query);

const role_items = computed(() => [
  { value: "user", label: t("admin.users.roles.user") },
  { value: "admin", label: t("admin.users.roles.admin") },
]);
const integration_items = computed(() => [
  { value: "google", label: "YouTube" },
  { value: "twitch", label: "Twitch" },
  { value: "without", label: t("admin.users.no_integration") },
]);
const onboarded_items = computed(() => [
  { value: "true", label: t("admin.users.filters.onboarded") },
  { value: "false", label: t("admin.users.filters.not_onboarded") },
]);

const has_filters = computed(
  () =>
    search.value.trim() !== "" ||
    role.value !== undefined ||
    integration.value !== undefined ||
    onboarded.value !== undefined,
);

const reset_filters = () => {
  search.value = "";
  role.value = undefined;
  integration.value = undefined;
  onboarded.value = undefined;
};
</script>

<template>
  <div class="space-y-6 pb-8">
    <div>
      <h1 class="page-title">{{ t("admin.nav.users") }}</h1>
      <p v-if="users" class="text-ui-text-muted mt-1 text-sm">
        {{ t("admin.users.count", users.total) }}
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <AdminSearchInput v-model="search" :placeholder="t('admin.users.filters.search')" />
      <WatcherFormSelect
        v-model="role"
        class="w-40"
        :items="role_items"
        :placeholder="t('admin.users.filters.all_roles')"
      />
      <WatcherFormSelect
        v-model="integration"
        class="w-44"
        :items="integration_items"
        :placeholder="t('admin.users.filters.all_integrations')"
      />
      <WatcherFormSelect
        v-model="onboarded"
        class="w-44"
        :items="onboarded_items"
        :placeholder="t('admin.users.filters.all_onboarding')"
      />
      <WatcherButton
        v-if="has_filters"
        :label="t('admin.filters.reset')"
        icon="lucide:rotate-ccw"
        size="sm"
        color="neutral"
        @click="reset_filters"
      />
    </div>

    <div
      v-if="users"
      class="bg-ui-bg overflow-x-auto rounded-2xl shadow-[0_0_0_1px_var(--ui-border)]"
      :class="{ 'opacity-60': status === 'pending' }"
    >
      <table class="w-full text-sm">
        <thead class="text-ui-text-muted text-left text-xs">
          <tr>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.users.columns.name") }}</th>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.users.columns.integrations") }}</th>
            <th class="px-4 py-2.5 text-right font-normal">
              {{ t("admin.users.columns.subscriptions") }}
            </th>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.users.columns.created_at") }}</th>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.users.columns.last_seen_at") }}</th>
          </tr>
        </thead>
        <tbody class="divide-ui-border divide-y">
          <tr
            v-for="user in users.items"
            :key="user.id"
            class="hover:bg-ui-text/[0.03] relative transition-colors"
          >
            <td class="px-4 py-2.5">
              <NuxtLink
                :to="`/admin/users/${user.id}`"
                class="text-ui-text font-medium after:absolute after:inset-0"
              >
                {{ user.name }}
              </NuxtLink>
              <span
                v-if="user.role === 'admin'"
                class="bg-alt/15 text-alt ml-2 rounded px-1.5 py-0.5 text-[11px] font-medium"
              >
                {{ t("admin.users.roles.admin") }}
              </span>
              <span
                v-if="!user.is_onboarded"
                class="bg-ui-text/10 text-ui-text-muted ml-2 rounded px-1.5 py-0.5 text-[11px]"
              >
                {{ t("admin.users.filters.not_onboarded") }}
              </span>
            </td>
            <td class="px-4 py-2.5">
              <AdminUserIntegrations :integrations="user.integrations" />
            </td>
            <td class="px-4 py-2.5 text-right tabular-nums">{{ user.subscriptions_count }}</td>
            <td class="text-ui-text-muted px-4 py-2.5 whitespace-nowrap">
              {{ dates.format(user.created_at) }}
            </td>
            <td class="text-ui-text-muted px-4 py-2.5 whitespace-nowrap">
              {{ user.last_seen_at ? dates.ago(user.last_seen_at) : "—" }}
            </td>
          </tr>
          <tr v-if="!users.items.length">
            <td colspan="5" class="text-ui-text-muted px-4 py-8 text-center">
              {{ t("admin.users.empty") }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="users && users.total > ADMIN_USERS_PER_PAGE" class="flex justify-center">
      <WatcherPagination
        v-model:page="page"
        :total-items="users.total"
        :per-page="ADMIN_USERS_PER_PAGE"
      />
    </div>
  </div>
</template>
