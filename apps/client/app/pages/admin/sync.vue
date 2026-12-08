<script lang="ts" setup>
import type { SyncQueueStats } from "@watcher/common";

import type { AdminStatStatus } from "~/components/admin/AdminStat.vue";
import {
  useAdminSync,
  useAdminSyncRequests,
  type RequestsPeriod,
} from "~/composables/admin/useAdminSync";

definePageMeta({ layout: "admin", middleware: "admin" });

const { t, locale } = useI18n();
const { numbers, dates } = useFormatter();

useMeta({ title: () => t("admin.nav.sync") });

const REFRESH_INTERVAL = 30_000;

const period = ref<RequestsPeriod>("24h");

const { data: sync, refresh: refresh_sync, status } = await useAdminSync();
const { data: requests, refresh: refresh_requests } = await useAdminSyncRequests(period);

const refreshed_at = ref(Date.now());
const refresh = async () => {
  await Promise.all([refresh_sync(), refresh_requests()]);
  refreshed_at.value = Date.now();
};

const visibility = useDocumentVisibility();
const { pause, resume } = useIntervalFn(refresh, REFRESH_INTERVAL);
watch(visibility, (value) => (value === "visible" ? resume() : pause()));

const percent = (ratio: number) =>
  new Intl.NumberFormat(locale.value, { style: "percent", maximumFractionDigits: 1 }).format(ratio);

const duration = (seconds: number) => {
  if (seconds < 60) {
    return t("admin.sync.seconds", { count: seconds });
  }
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return t("admin.sync.minutes", { count: minutes });
  }
  return t("admin.sync.hours", { hours: Math.floor(minutes / 60), minutes: minutes % 60 });
};

const queue_stats = (queue: SyncQueueStats, label: string) => [
  { label, value: numbers.compact(queue.scheduled) },
  { label: t("admin.sync.stats.due"), value: numbers.compact(queue.due) },
  {
    label: t("admin.sync.stats.failing"),
    value: numbers.compact(queue.failing),
    hint: percent(queue.failing_ratio),
  },
  { label: t("admin.sync.stats.lag"), value: duration(queue.lag_seconds) },
];

const alert_status = (...alerts: Array<string>): AdminStatStatus | undefined =>
  alerts.some((alert) => sync.value?.health.alerts.includes(alert as never))
    ? "critical"
    : undefined;

const youtube_stats = computed(() => {
  const youtube = sync.value?.health.youtube;
  if (!youtube) {
    return [];
  }
  const [scheduled, due, failing, lag] = queue_stats(youtube.feeds, t("admin.sync.stats.channels"));
  return [
    scheduled!,
    due!,
    { ...failing!, status: alert_status("youtube_feeds_failing") },
    { ...lag!, status: alert_status("youtube_feeds_lagging") },
    { label: t("admin.sync.stats.websub"), value: numbers.compact(youtube.feeds.websub_active) },
    {
      label: t("admin.sync.stats.quota"),
      value: `${numbers.compact(youtube.quota.used)} / ${numbers.compact(youtube.quota.limit)}`,
      hint: percent(youtube.quota.used / youtube.quota.limit),
      status: alert_status("youtube_quota_low"),
    },
  ];
});

const twitch_stats = computed(() => {
  const twitch = sync.value?.health.twitch;
  if (!twitch) {
    return [];
  }
  const [scheduled, due, failing, lag] = queue_stats(twitch.lives, t("admin.sync.stats.channels"));
  const { limit, lowest_remaining } = twitch.rate_limit;
  return [
    scheduled!,
    due!,
    { ...failing!, status: alert_status("twitch_lives_failing") },
    { ...lag!, status: alert_status("twitch_lives_lagging") },
    {
      label: t("admin.sync.stats.unchecked_vods"),
      value: numbers.compact(twitch.unchecked_vods),
      status: alert_status("twitch_expire_lagging"),
    },
    {
      label: t("admin.sync.stats.rate_limit"),
      value: limit === null ? "—" : `${lowest_remaining ?? "—"} / ${limit}`,
      status: alert_status("twitch_rate_limited"),
    },
  ];
});

const periods = computed<Array<{ value: RequestsPeriod; label: string }>>(() => [
  { value: "24h", label: t("admin.sync.requests.periods.24h") },
  { value: "7d", label: t("admin.sync.requests.periods.7d") },
]);

const services_label: Record<string, string> = { youtube: "YouTube", twitch: "Twitch" };

const show_hours_table = ref(false);
</script>

<template>
  <div class="space-y-10 pb-8">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="page-title">{{ t("admin.nav.sync") }}</h1>
        <p class="text-ui-text-muted mt-1 text-sm">
          {{ t("admin.sync.refreshed", { date: dates.ago(refreshed_at) }) }}
        </p>
      </div>
      <WatcherButton
        :label="t('admin.sync.refresh')"
        icon="lucide:refresh-cw"
        size="sm"
        :loading="status === 'pending'"
        @click="refresh"
      />
    </div>

    <div
      v-if="sync"
      class="flex items-start gap-3 rounded-2xl p-4 text-sm"
      :class="
        sync.health.alerts.length
          ? 'bg-[#dc3c3d]/10 shadow-[0_0_0_1px_rgb(220_60_61/0.35)]'
          : 'bg-ui-bg shadow-[0_0_0_1px_var(--ui-border)]'
      "
      role="status"
    >
      <template v-if="sync.health.alerts.length">
        <Icon name="lucide:triangle-alert" class="mt-0.5 shrink-0 text-lg text-[#dc3c3d]" />
        <div>
          <p class="text-ui-text font-medium">
            {{ t("admin.sync.alerts.title", { count: sync.health.alerts.length }) }}
          </p>
          <ul class="text-ui-text-muted mt-1 list-disc space-y-0.5 pl-4">
            <li v-for="alert in sync.health.alerts" :key="alert">
              {{ t(`admin.sync.alerts.${alert}`) }}
            </li>
          </ul>
        </div>
      </template>
      <template v-else>
        <Icon name="lucide:circle-check" class="mt-0.5 shrink-0 text-lg text-[#0aac23]" />
        <p class="text-ui-text">{{ t("admin.sync.alerts.none") }}</p>
      </template>
    </div>

    <div class="grid gap-10 xl:grid-cols-2">
      <AdminSection title="YouTube" :description="t('admin.sync.youtube_description')">
        <dl class="divide-ui-border grid grid-cols-2 divide-x divide-y sm:grid-cols-3">
          <AdminStat v-for="stat in youtube_stats" :key="stat.label" v-bind="stat" />
        </dl>
      </AdminSection>

      <AdminSection title="Twitch" :description="t('admin.sync.twitch_description')">
        <dl class="divide-ui-border grid grid-cols-2 divide-x divide-y sm:grid-cols-3">
          <AdminStat v-for="stat in twitch_stats" :key="stat.label" v-bind="stat" />
        </dl>
      </AdminSection>
    </div>

    <AdminSection
      :title="t('admin.sync.requests.title')"
      :description="t('admin.sync.requests.description')"
    >
      <template #actions>
        <div class="bg-ui-text/[0.06] flex rounded-lg p-0.5 text-sm" role="group">
          <button
            v-for="option in periods"
            :key="option.value"
            type="button"
            class="rounded-md px-3 py-1 transition-colors"
            :class="
              period === option.value
                ? 'bg-ui-bg text-ui-text shadow-[0_0_0_1px_var(--ui-border)]'
                : 'text-ui-text-muted hover:text-ui-text'
            "
            :aria-pressed="period === option.value"
            @click="period = option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </template>

      <div v-if="requests" class="space-y-6 p-4">
        <AdminRequestsChart :hours="requests.hours" />

        <button
          type="button"
          class="text-ui-text-muted hover:text-ui-text text-xs underline-offset-2 hover:underline"
          :aria-expanded="show_hours_table"
          @click="show_hours_table = !show_hours_table"
        >
          {{
            t(
              show_hours_table
                ? "admin.sync.requests.hide_table"
                : "admin.sync.requests.show_table",
            )
          }}
        </button>

        <div v-if="show_hours_table" class="max-h-80 overflow-y-auto">
          <table class="w-full text-sm">
            <thead class="text-ui-text-muted bg-ui-bg sticky top-0 text-left text-xs">
              <tr>
                <th class="py-2 font-normal">{{ t("admin.sync.requests.hour") }}</th>
                <th class="py-2 text-right font-normal">{{ t("admin.sync.requests.total") }}</th>
                <th class="py-2 text-right font-normal">{{ t("admin.sync.requests.failed") }}</th>
                <th class="py-2 text-right font-normal">429</th>
              </tr>
            </thead>
            <tbody class="divide-ui-border divide-y tabular-nums">
              <tr v-for="hour in requests.hours.toReversed()" :key="hour.hour">
                <td class="py-1.5">{{ new Date(hour.hour).toLocaleString() }}</td>
                <td class="py-1.5 text-right">{{ hour.requests }}</td>
                <td class="py-1.5 text-right">{{ hour.failures }}</td>
                <td class="py-1.5 text-right">{{ hour.rate_limited }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <table class="w-full text-sm">
          <thead class="text-ui-text-muted text-left text-xs">
            <tr>
              <th class="py-2 font-normal">{{ t("admin.sync.requests.name") }}</th>
              <th class="py-2 text-right font-normal">{{ t("admin.sync.requests.total") }}</th>
              <th class="py-2 text-right font-normal">{{ t("admin.sync.requests.failed") }}</th>
              <th class="py-2 text-right font-normal">429</th>
            </tr>
          </thead>
          <tbody class="divide-ui-border divide-y tabular-nums">
            <tr v-for="row in requests.by_name" :key="row.name">
              <td class="py-1.5 font-mono text-xs">{{ row.name }}</td>
              <td class="py-1.5 text-right">{{ numbers.compact(row.requests) }}</td>
              <td class="py-1.5 text-right">
                {{ numbers.compact(row.failures) }}
                <span v-if="row.requests" class="text-ui-text-muted text-xs">
                  ({{ percent(row.failures / row.requests) }})
                </span>
              </td>
              <td class="py-1.5 text-right">{{ numbers.compact(row.rate_limited) }}</td>
            </tr>
            <tr v-if="!requests.by_name.length">
              <td colspan="4" class="text-ui-text-muted py-4 text-center">
                {{ t("admin.sync.requests.empty") }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminSection>

    <AdminSection
      v-if="sync"
      :title="t('admin.sync.failing.title')"
      :description="t('admin.sync.failing.description')"
    >
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="text-ui-text-muted text-left text-xs">
            <tr>
              <th class="px-4 py-2 font-normal">{{ t("admin.sync.failing.channel") }}</th>
              <th class="px-4 py-2 text-right font-normal">
                {{ t("admin.sync.failing.failures") }}
              </th>
              <th class="px-4 py-2 font-normal">{{ t("admin.sync.failing.checked_at") }}</th>
              <th class="px-4 py-2 font-normal">{{ t("admin.sync.failing.next_check_at") }}</th>
              <th class="px-4 py-2 font-normal">{{ t("admin.sync.failing.last_video_at") }}</th>
            </tr>
          </thead>
          <tbody class="divide-ui-border divide-y">
            <tr v-for="channel in sync.failing_channels" :key="channel.id">
              <td class="px-4 py-2">
                <div class="flex items-center gap-2.5">
                  <img
                    :src="channel.logo"
                    :alt="''"
                    width="24"
                    height="24"
                    loading="lazy"
                    class="size-6 shrink-0 rounded-full object-cover"
                  />
                  <span class="text-ui-text truncate">{{ channel.name }}</span>
                  <span class="text-ui-text-muted text-xs">{{
                    services_label[channel.service]
                  }}</span>
                </div>
              </td>
              <td class="px-4 py-2 text-right tabular-nums">{{ channel.failures }}</td>
              <td class="text-ui-text-muted px-4 py-2 whitespace-nowrap">
                {{ channel.checked_at ? dates.ago(channel.checked_at) : "—" }}
              </td>
              <td class="text-ui-text-muted px-4 py-2 whitespace-nowrap">
                {{ channel.next_check_at ? dates.ago(channel.next_check_at) : "—" }}
              </td>
              <td class="text-ui-text-muted px-4 py-2 whitespace-nowrap">
                {{ channel.last_video_at ? dates.ago(channel.last_video_at) : "—" }}
              </td>
            </tr>
            <tr v-if="!sync.failing_channels.length">
              <td colspan="5" class="text-ui-text-muted px-4 py-6 text-center">
                {{ t("admin.sync.failing.empty") }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminSection>

    <AdminSection
      v-if="sync"
      :title="t('admin.sync.user_syncs.title')"
      :description="t('admin.sync.user_syncs.description')"
    >
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="text-ui-text-muted text-left text-xs">
            <tr>
              <th class="px-4 py-2 font-normal">{{ t("admin.sync.user_syncs.user") }}</th>
              <th class="px-4 py-2 font-normal">{{ t("admin.sync.user_syncs.status") }}</th>
              <th class="px-4 py-2 font-normal">{{ t("admin.sync.user_syncs.started_at") }}</th>
              <th class="px-4 py-2 font-normal">{{ t("admin.sync.user_syncs.duration") }}</th>
            </tr>
          </thead>
          <tbody class="divide-ui-border divide-y">
            <tr v-for="row in sync.user_syncs" :key="row.user_id">
              <td class="text-ui-text px-4 py-2">{{ row.name }}</td>
              <td class="px-4 py-2">
                <span v-if="!row.finished_at" class="text-ui-text flex items-center gap-1.5">
                  <Icon name="lucide:loader-circle" class="animate-spin" />
                  {{ t("admin.sync.user_syncs.running") }}
                </span>
                <span
                  v-else-if="row.error"
                  class="text-ui-text flex items-center gap-1.5"
                  :title="row.error"
                >
                  <Icon name="lucide:circle-x" class="shrink-0 text-[#dc3c3d]" />
                  <span class="max-w-80 truncate font-mono text-xs">{{ row.error }}</span>
                </span>
                <span v-else class="text-ui-text flex items-center gap-1.5">
                  <Icon name="lucide:circle-check" class="text-[#0aac23]" />
                  {{ t("admin.sync.user_syncs.succeeded") }}
                </span>
              </td>
              <td class="text-ui-text-muted px-4 py-2 whitespace-nowrap">
                {{ dates.ago(row.started_at) }}
              </td>
              <td class="text-ui-text-muted px-4 py-2 whitespace-nowrap tabular-nums">
                {{
                  row.finished_at
                    ? duration(
                        Math.round(
                          (new Date(row.finished_at).getTime() -
                            new Date(row.started_at).getTime()) /
                            1000,
                        ),
                      )
                    : "—"
                }}
              </td>
            </tr>
            <tr v-if="!sync.user_syncs.length">
              <td colspan="4" class="text-ui-text-muted px-4 py-6 text-center">
                {{ t("admin.sync.user_syncs.empty") }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminSection>
  </div>
</template>
