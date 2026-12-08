<script lang="ts" setup>
import { useAdminChannel } from "~/composables/admin/useAdminChannels";

definePageMeta({ layout: "admin", middleware: "admin" });

const { t } = useI18n();
const { dates, numbers } = useFormatter();
const route = useRoute();

const id = computed(() => route.params.id as string);
const { data: channel } = await useAdminChannel(id);

useMeta({ title: () => channel.value?.name ?? t("admin.nav.channels") });

const SERVICE_LABELS: Record<string, string> = { youtube: "YouTube", twitch: "Twitch" };

const date_or_dash = (date: string | null) => (date ? dates.ago(date) : "—");

const sync_stats = computed(() => {
  const value = channel.value;
  if (!value) {
    return [];
  }
  const { sync } = value;
  const stats = [
    { label: t("admin.channels.columns.last_video"), value: date_or_dash(sync.last_video_at) },
    { label: t("admin.channels.columns.checked_at"), value: date_or_dash(sync.checked_at) },
    {
      label: t("admin.channels.sync.next_check_at"),
      value: sync.next_check_at ? dates.ago(sync.next_check_at) : t("admin.channels.status.paused"),
    },
    {
      label: t("admin.channels.sync.failures"),
      value: String(sync.failures),
      status: sync.failures > 0 ? ("critical" as const) : undefined,
    },
    { label: t("admin.channels.sync.last_synced_at"), value: date_or_dash(sync.last_synced_at) },
  ];

  if (value.service === "youtube") {
    stats.push(
      {
        label: t("admin.channels.sync.websub_expires_at"),
        value: date_or_dash(sync.websub_expires_at),
      },
      {
        label: t("admin.channels.sync.websub_renew_at"),
        value: date_or_dash(sync.websub_renew_at),
      },
    );
  } else {
    stats.push(
      {
        label: t("admin.channels.sync.live"),
        value: sync.live_stream_id
          ? t("admin.channels.sync.live_on")
          : t("admin.channels.sync.live_off"),
      },
      { label: t("admin.channels.sync.vods_due_at"), value: date_or_dash(sync.vods_due_at) },
    );
  }

  return stats;
});
</script>

<template>
  <div v-if="channel" class="space-y-10 pb-8">
    <div class="space-y-4">
      <NuxtLink
        to="/admin/channels"
        class="text-ui-text-muted hover:text-ui-text inline-flex items-center gap-1.5 text-sm"
      >
        <Icon name="lucide:arrow-left" />
        {{ t("admin.nav.channels") }}
      </NuxtLink>

      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <img
            :src="channel.logo"
            alt=""
            width="64"
            height="64"
            class="size-16 shrink-0 rounded-full object-cover"
          />
          <div>
            <h1 class="page-title">{{ channel.name }}</h1>
            <p class="text-ui-text-muted mt-1 text-sm">
              {{ SERVICE_LABELS[channel.service] }} ·
              {{ t("admin.channels.followers", channel.followers) }} ·
              {{ t("admin.channels.videos", channel.videos) }}
            </p>
            <p class="text-ui-text-muted mt-0.5 font-mono text-xs">{{ channel.service_id }}</p>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <AdminChannelSyncStatus :sync="channel.sync" class="text-sm" />
          <WatcherButton
            :to="channel.url"
            new-tab
            :label="t('admin.channels.open', { service: SERVICE_LABELS[channel.service] })"
            icon="lucide:external-link"
            size="sm"
          />
        </div>
      </div>
    </div>

    <AdminSection
      :title="t('admin.channels.sections.sync')"
      :description="t('admin.channels.sections.sync_description')"
    >
      <dl class="divide-ui-border grid grid-cols-2 divide-x divide-y sm:grid-cols-3 lg:grid-cols-4">
        <AdminStat v-for="stat in sync_stats" :key="stat.label" v-bind="stat" />
      </dl>
    </AdminSection>

    <AdminSection :title="t('admin.channels.sections.latest_videos')">
      <template #actions>
        <NuxtLink
          :to="{ path: '/admin/videos', query: { subscription_id: channel.id } }"
          class="text-ui-text-muted hover:text-ui-text text-sm underline-offset-2 hover:underline"
        >
          {{ t("admin.channels.all_videos") }}
        </NuxtLink>
      </template>

      <ul class="divide-ui-border divide-y text-sm">
        <li
          v-for="video in channel.latest_videos"
          :key="video.id"
          class="hover:bg-ui-text/[0.03] relative flex items-center gap-3 p-3 transition-colors"
        >
          <img
            :src="video.thumbnail"
            alt=""
            width="96"
            height="54"
            loading="lazy"
            class="bg-ui-text/5 h-[54px] w-24 shrink-0 rounded-md object-cover"
          />
          <div class="min-w-0 flex-1">
            <NuxtLink
              :to="`/admin/videos/${video.id}`"
              class="text-ui-text block truncate after:absolute after:inset-0"
            >
              {{ video.title }}
            </NuxtLink>
            <p class="text-ui-text-muted text-xs">
              {{ dates.ago(video.created_at) }} · {{ numbers.displaySeconds(video.duration) }}
              <template v-if="video.content_type === 'live'">
                · {{ t("admin.channels.live_vod") }}</template
              >
            </p>
          </div>
        </li>
        <li v-if="!channel.latest_videos.length" class="text-ui-text-muted p-4">
          {{ t("admin.channels.no_video") }}
        </li>
      </ul>
    </AdminSection>
  </div>
</template>
