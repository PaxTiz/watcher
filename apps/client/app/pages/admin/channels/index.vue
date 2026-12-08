<script lang="ts" setup>
import {
  ADMIN_CHANNELS_PER_PAGE,
  type AdminChannelsQuery,
  useAdminChannels,
} from "~/composables/admin/useAdminChannels";

definePageMeta({ layout: "admin", middleware: "admin" });

const { t } = useI18n();
const { dates, numbers } = useFormatter();
const route = useRoute();

useMeta({ title: () => t("admin.nav.channels") });

const search = ref("");
const debounced_search = refDebounced(search, 300);
const service = ref<string>();
const status = ref<string>();
const sort = ref<AdminChannelsQuery["sort"]>("followers");
const page = ref(Number(route.query.page) || 1);

watch([debounced_search, service, status, sort], () => {
  page.value = 1;
});

const query = computed<AdminChannelsQuery>(() => ({
  page: page.value,
  per_page: ADMIN_CHANNELS_PER_PAGE,
  query: debounced_search.value.trim() || undefined,
  service: service.value as AdminChannelsQuery["service"],
  status: status.value as AdminChannelsQuery["status"],
  sort: sort.value,
}));

const { data: channels, status: fetch_status } = await useAdminChannels(query);

const SERVICE_LABELS: Record<string, string> = { youtube: "YouTube", twitch: "Twitch" };

const service_items = computed(() => [
  { value: "youtube", label: "YouTube" },
  { value: "twitch", label: "Twitch" },
]);
const status_items = computed(() => [
  { value: "failing", label: t("admin.channels.filters.failing") },
  { value: "orphan", label: t("admin.channels.filters.orphan") },
]);
const sort_items = computed(() => [
  { value: "followers", label: t("admin.channels.sort.followers") },
  { value: "last_video", label: t("admin.channels.sort.last_video") },
  { value: "name", label: t("admin.channels.sort.name") },
]);

const has_filters = computed(
  () =>
    search.value.trim() !== "" ||
    service.value !== undefined ||
    status.value !== undefined ||
    sort.value !== "followers",
);

const reset_filters = () => {
  search.value = "";
  service.value = undefined;
  status.value = undefined;
  sort.value = "followers";
};
</script>

<template>
  <div class="space-y-6 pb-8">
    <div>
      <h1 class="page-title">{{ t("admin.nav.channels") }}</h1>
      <p v-if="channels" class="text-ui-text-muted mt-1 text-sm">
        {{ t("admin.channels.count", channels.total) }}
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <AdminSearchInput v-model="search" :placeholder="t('admin.channels.filters.search')" />
      <WatcherFormSelect
        v-model="service"
        class="w-44"
        :items="service_items"
        :placeholder="t('admin.channels.filters.all_services')"
      />
      <WatcherFormSelect
        v-model="status"
        class="w-44"
        :items="status_items"
        :placeholder="t('admin.channels.filters.all_statuses')"
      />
      <WatcherFormSelect v-model="sort" class="w-52" :items="sort_items" :clearable="false" />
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
      v-if="channels"
      class="bg-ui-bg overflow-x-auto rounded-2xl shadow-[0_0_0_1px_var(--ui-border)]"
      :class="{ 'opacity-60': fetch_status === 'pending' }"
    >
      <table class="w-full text-sm">
        <thead class="text-ui-text-muted text-left text-xs">
          <tr>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.channels.columns.name") }}</th>
            <th class="px-4 py-2.5 text-right font-normal">
              {{ t("admin.channels.columns.followers") }}
            </th>
            <th class="px-4 py-2.5 text-right font-normal">
              {{ t("admin.channels.columns.videos") }}
            </th>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.channels.columns.last_video") }}</th>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.channels.columns.checked_at") }}</th>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.channels.columns.status") }}</th>
          </tr>
        </thead>
        <tbody class="divide-ui-border divide-y">
          <tr
            v-for="channel in channels.items"
            :key="channel.id"
            class="hover:bg-ui-text/[0.03] relative transition-colors"
          >
            <td class="px-4 py-2">
              <div class="flex items-center gap-2.5">
                <img
                  :src="channel.logo"
                  alt=""
                  width="28"
                  height="28"
                  loading="lazy"
                  class="size-7 shrink-0 rounded-full object-cover"
                />
                <NuxtLink
                  :to="`/admin/channels/${channel.id}`"
                  class="text-ui-text truncate font-medium after:absolute after:inset-0"
                >
                  {{ channel.name }}
                </NuxtLink>
                <span class="text-ui-text-muted text-xs">{{
                  SERVICE_LABELS[channel.service]
                }}</span>
              </div>
            </td>
            <td class="px-4 py-2 text-right tabular-nums">{{ channel.followers }}</td>
            <td class="px-4 py-2 text-right tabular-nums">{{ numbers.compact(channel.videos) }}</td>
            <td class="text-ui-text-muted px-4 py-2 whitespace-nowrap">
              {{ channel.sync.last_video_at ? dates.ago(channel.sync.last_video_at) : "—" }}
            </td>
            <td class="text-ui-text-muted px-4 py-2 whitespace-nowrap">
              {{ channel.sync.checked_at ? dates.ago(channel.sync.checked_at) : "—" }}
            </td>
            <td class="px-4 py-2"><AdminChannelSyncStatus :sync="channel.sync" /></td>
          </tr>
          <tr v-if="!channels.items.length">
            <td colspan="6" class="text-ui-text-muted px-4 py-8 text-center">
              {{ t("admin.channels.empty") }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="channels && channels.total > ADMIN_CHANNELS_PER_PAGE" class="flex justify-center">
      <WatcherPagination
        v-model:page="page"
        :total-items="channels.total"
        :per-page="ADMIN_CHANNELS_PER_PAGE"
      />
    </div>
  </div>
</template>
