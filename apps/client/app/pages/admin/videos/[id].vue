<script lang="ts" setup>
import { useAdminVideo } from "~/composables/admin/useAdminVideos";

definePageMeta({ layout: "admin", middleware: "admin" });

const { t } = useI18n();
const { dates, numbers } = useFormatter();
const route = useRoute();

const id = computed(() => route.params.id as string);
const { data: video } = await useAdminVideo(id);

useMeta({ title: () => video.value?.title ?? t("admin.nav.videos") });

const SERVICE_LABELS: Record<string, string> = { youtube: "YouTube", twitch: "Twitch" };

const show_description = ref(false);

const details = computed(() => {
  const value = video.value;
  if (!value) {
    return [];
  }
  return [
    { label: t("admin.videos.columns.published"), value: dates.ago(value.created_at) },
    { label: t("admin.videos.columns.duration"), value: numbers.displaySeconds(value.duration) },
    {
      label: t("admin.videos.columns.type"),
      value: t(`admin.videos.content_types.${value.content_type}`),
    },
    { label: t("admin.videos.columns.synced"), value: dates.ago(value.last_synced_at) },
    ...(value.service === "twitch"
      ? [
          {
            label: t("admin.videos.checked_at"),
            value: value.checked_at ? dates.ago(value.checked_at) : "—",
          },
        ]
      : []),
    {
      label: t("admin.videos.large_thumbnail"),
      value: value.thumbnail_large ? t("admin.videos.generated") : t("admin.videos.not_generated"),
    },
  ];
});

const usage_stats = computed(() =>
  video.value
    ? (["started", "watched", "hidden"] as const).map((key) => ({
        label: t(`admin.videos.usage.${key}`),
        value: String(video.value!.usage[key]),
      }))
    : [],
);

const palette_swatches = computed(() => {
  const palette = video.value?.palette;
  if (!palette) {
    return [];
  }
  return [
    ...(["base", "vivid", "light", "dark", "ink"] as const).map((key) => ({
      key,
      color: `rgb(${palette[key]})`,
    })),
    ...palette.regions.map((color, index) => ({
      key: `region ${index + 1}`,
      color: `rgb(${color})`,
    })),
  ];
});
</script>

<template>
  <div v-if="video" class="space-y-10 pb-8">
    <div class="space-y-4">
      <NuxtLink
        to="/admin/videos"
        class="text-ui-text-muted hover:text-ui-text inline-flex items-center gap-1.5 text-sm"
      >
        <Icon name="lucide:arrow-left" />
        {{ t("admin.nav.videos") }}
      </NuxtLink>

      <div class="grid gap-6 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
        <img
          :src="video.thumbnail_large || video.thumbnail"
          alt=""
          width="700"
          height="394"
          class="bg-ui-text/5 aspect-video w-full rounded-2xl object-cover"
        />

        <div class="min-w-0 space-y-3">
          <h1 class="page-title">{{ video.title }}</h1>
          <NuxtLink
            :to="`/admin/channels/${video.channel.id}`"
            class="text-ui-text hover:text-alt inline-flex items-center gap-2 text-sm"
          >
            <img
              :src="video.channel.logo"
              alt=""
              width="24"
              height="24"
              class="size-6 rounded-full object-cover"
            />
            {{ video.channel.name }}
          </NuxtLink>
          <p class="text-ui-text-muted font-mono text-xs">
            {{ SERVICE_LABELS[video.service] }} · {{ video.service_id }}
          </p>
          <WatcherButton
            :to="video.url"
            new-tab
            :label="t('admin.channels.open', { service: SERVICE_LABELS[video.service] })"
            icon="lucide:external-link"
            size="sm"
          />
        </div>
      </div>
    </div>

    <AdminSection :title="t('admin.videos.sections.details')">
      <dl class="divide-ui-border grid grid-cols-2 divide-x divide-y sm:grid-cols-3">
        <AdminStat v-for="stat in details" :key="stat.label" v-bind="stat" />
      </dl>
    </AdminSection>

    <div class="grid gap-10 xl:grid-cols-2">
      <AdminSection
        :title="t('admin.videos.sections.usage')"
        :description="t('admin.videos.usage_description')"
      >
        <dl class="divide-ui-border grid grid-cols-3 divide-x">
          <AdminStat v-for="stat in usage_stats" :key="stat.label" v-bind="stat" />
        </dl>
      </AdminSection>

      <AdminSection
        :title="t('admin.videos.sections.guests')"
        :description="t('admin.videos.guests_description')"
      >
        <ul v-if="video.guests.length" class="flex flex-wrap gap-2 p-4">
          <li v-for="guest in video.guests" :key="guest.key">
            <NuxtLink
              v-if="guest.channel"
              :to="`/admin/channels/${guest.channel.id}`"
              class="bg-ui-text/[0.06] text-ui-text hover:bg-ui-text/10 flex items-center gap-1.5 rounded-full py-1 pr-3 pl-1 text-sm transition-colors"
            >
              <img
                :src="guest.channel.logo"
                alt=""
                width="20"
                height="20"
                class="size-5 rounded-full object-cover"
              />
              {{ guest.channel.name }}
            </NuxtLink>
            <span
              v-else
              class="bg-ui-text/[0.06] text-ui-text-muted block rounded-full px-3 py-1 font-mono text-xs"
            >
              {{ guest.key }}
            </span>
          </li>
        </ul>
        <p v-else class="text-ui-text-muted p-4 text-sm">{{ t("admin.videos.no_guest") }}</p>
      </AdminSection>
    </div>

    <AdminSection :title="t('admin.videos.sections.palette')">
      <ul v-if="palette_swatches.length" class="flex flex-wrap gap-4 p-4">
        <li v-for="swatch in palette_swatches" :key="swatch.key" class="space-y-1 text-center">
          <span
            class="block size-10 rounded-lg shadow-[0_0_0_1px_var(--ui-border)]"
            :style="{ background: swatch.color }"
          />
          <span class="text-ui-text-muted block text-[11px]">{{ swatch.key }}</span>
        </li>
      </ul>
      <p v-else class="text-ui-text-muted p-4 text-sm">{{ t("admin.videos.no_palette") }}</p>
    </AdminSection>

    <AdminSection :title="t('admin.videos.sections.description')">
      <div class="p-4">
        <p
          class="text-ui-text text-sm whitespace-pre-line"
          :class="{ 'line-clamp-6': !show_description }"
        >
          {{ video.description || "—" }}
        </p>
        <button
          v-if="video.description.length > 400"
          type="button"
          class="text-ui-text-muted hover:text-ui-text mt-2 text-xs underline-offset-2 hover:underline"
          @click="show_description = !show_description"
        >
          {{ t(show_description ? "admin.videos.show_less" : "admin.videos.show_more") }}
        </button>
      </div>
    </AdminSection>
  </div>
</template>
