<script lang="ts" setup>
import {
  ADMIN_VIDEOS_PER_PAGE,
  type AdminVideosQuery,
  useAdminVideos,
} from "~/composables/admin/useAdminVideos";

definePageMeta({ layout: "admin", middleware: "admin" });

const { t } = useI18n();
const { dates, numbers, videos: video_formatter } = useFormatter();
const route = useRoute();

useMeta({ title: () => t("admin.nav.videos") });

const search = ref("");
const debounced_search = refDebounced(search, 300);
const service = ref<string>();
const content_type = ref<string>();
const duration = ref<string>();
const page = ref(1);

const subscription_id = computed(() =>
  typeof route.query.subscription_id === "string" ? route.query.subscription_id : undefined,
);

watch([debounced_search, service, content_type, duration, subscription_id], () => {
  page.value = 1;
});

const query = computed<AdminVideosQuery>(() => ({
  page: page.value,
  per_page: ADMIN_VIDEOS_PER_PAGE,
  query: debounced_search.value.trim() || undefined,
  service: service.value as AdminVideosQuery["service"],
  subscription_id: subscription_id.value,
  content_type: content_type.value as AdminVideosQuery["content_type"],
  duration: duration.value as AdminVideosQuery["duration"],
}));

const { data: videos, status } = await useAdminVideos(query);

const filtered_channel = computed(() =>
  subscription_id.value ? videos.value?.items[0]?.channel : undefined,
);

const service_items = computed(() => [
  { value: "youtube", label: "YouTube" },
  { value: "twitch", label: "Twitch" },
]);
const content_type_items = computed(() => [
  { value: "video", label: t("admin.videos.content_types.video") },
  { value: "live", label: t("admin.videos.content_types.live") },
]);
const duration_items = computed(() =>
  (
    [
      "less_than_10_minutes",
      "between_10_30_minutes",
      "between_30_60_minutes",
      "greater_than_1_hour",
    ] as const
  ).map((value) => ({ value, label: video_formatter.filters.duration(value) })),
);

const SERVICE_LABELS: Record<string, string> = { youtube: "YouTube", twitch: "Twitch" };

const has_filters = computed(
  () =>
    search.value.trim() !== "" ||
    service.value !== undefined ||
    content_type.value !== undefined ||
    duration.value !== undefined ||
    subscription_id.value !== undefined,
);

const reset_filters = async () => {
  search.value = "";
  service.value = undefined;
  content_type.value = undefined;
  duration.value = undefined;
  if (subscription_id.value) {
    await navigateTo("/admin/videos");
  }
};
</script>

<template>
  <div class="space-y-6 pb-8">
    <h1 class="page-title">{{ t("admin.nav.videos") }}</h1>

    <div class="flex flex-wrap items-center gap-3">
      <AdminSearchInput v-model="search" :placeholder="t('admin.videos.filters.search')" />
      <WatcherFormSelect
        v-model="service"
        class="w-44"
        :items="service_items"
        :placeholder="t('admin.channels.filters.all_services')"
      />
      <WatcherFormSelect
        v-model="content_type"
        class="w-44"
        :items="content_type_items"
        :placeholder="t('admin.videos.filters.all_types')"
      />
      <WatcherFormSelect
        v-model="duration"
        class="w-52"
        :items="duration_items"
        :placeholder="t('admin.videos.filters.all_durations')"
      />
      <WatcherButton
        v-if="has_filters"
        :label="t('admin.filters.reset')"
        icon="lucide:rotate-ccw"
        size="sm"
        color="neutral"
        @click="reset_filters"
      />
      <NuxtLink
        v-if="subscription_id"
        to="/admin/videos"
        class="bg-ui-text/10 text-ui-text hover:bg-ui-text/15 flex items-center gap-1.5 rounded-full py-1 pr-2 pl-3 text-sm transition-colors"
        :aria-label="t('admin.videos.filters.clear_channel')"
      >
        {{ filtered_channel?.name ?? t("admin.videos.filters.channel") }}
        <Icon name="lucide:x" />
      </NuxtLink>
    </div>

    <div
      v-if="videos"
      class="bg-ui-bg overflow-x-auto rounded-2xl shadow-[0_0_0_1px_var(--ui-border)]"
      :class="{ 'opacity-60': status === 'pending' }"
    >
      <table class="w-full text-sm">
        <thead class="text-ui-text-muted text-left text-xs">
          <tr>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.videos.columns.video") }}</th>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.videos.columns.channel") }}</th>
            <th class="px-4 py-2.5 text-right font-normal">
              {{ t("admin.videos.columns.duration") }}
            </th>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.videos.columns.published") }}</th>
            <th class="px-4 py-2.5 font-normal">{{ t("admin.videos.columns.synced") }}</th>
          </tr>
        </thead>
        <tbody class="divide-ui-border divide-y">
          <tr
            v-for="video in videos.items"
            :key="video.id"
            class="hover:bg-ui-text/[0.03] relative transition-colors"
          >
            <td class="max-w-[32rem] px-4 py-2">
              <div class="flex items-center gap-3">
                <img
                  :src="video.thumbnail"
                  alt=""
                  width="80"
                  height="45"
                  loading="lazy"
                  class="bg-ui-text/5 h-[45px] w-20 shrink-0 rounded-md object-cover"
                />
                <div class="min-w-0">
                  <NuxtLink
                    :to="`/admin/videos/${video.id}`"
                    class="text-ui-text line-clamp-2 after:absolute after:inset-0"
                  >
                    {{ video.title }}
                  </NuxtLink>
                  <p class="text-ui-text-muted text-xs">
                    {{ SERVICE_LABELS[video.service] }}
                    <template v-if="video.content_type === 'live'">
                      · {{ t("admin.videos.content_types.live") }}
                    </template>
                  </p>
                </div>
              </div>
            </td>
            <td class="text-ui-text-muted px-4 py-2 whitespace-nowrap">{{ video.channel.name }}</td>
            <td class="px-4 py-2 text-right whitespace-nowrap tabular-nums">
              {{ numbers.displaySeconds(video.duration) }}
            </td>
            <td class="text-ui-text-muted px-4 py-2 whitespace-nowrap">
              {{ dates.ago(video.created_at) }}
            </td>
            <td class="text-ui-text-muted px-4 py-2 whitespace-nowrap">
              {{ dates.ago(video.last_synced_at) }}
            </td>
          </tr>
          <tr v-if="!videos.items.length">
            <td colspan="5" class="text-ui-text-muted px-4 py-8 text-center">
              {{ t("admin.videos.empty") }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      v-if="videos && (page > 1 || videos.has_more)"
      class="flex items-center justify-center gap-3"
    >
      <WatcherButton
        :label="t('admin.videos.previous')"
        icon="lucide:chevron-left"
        size="sm"
        :disabled="page === 1"
        @click="page--"
      />
      <span class="text-ui-text-muted text-sm tabular-nums">{{ page }}</span>
      <WatcherButton
        :label="t('admin.videos.next')"
        icon="lucide:chevron-right"
        size="sm"
        :disabled="!videos.has_more"
        @click="page++"
      />
    </div>
  </div>
</template>
