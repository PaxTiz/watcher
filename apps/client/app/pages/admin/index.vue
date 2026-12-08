<script lang="ts" setup>
import type { AdminDailySeries } from "@watcher/common";

import { useAdminStats } from "~/composables/admin/useAdminStats";

definePageMeta({ layout: "admin", middleware: "admin" });

const { t, locale } = useI18n();

useMeta({ title: () => t("admin.title") });

const { data: stats } = await useAdminStats();

const number_format = computed(() => new Intl.NumberFormat(locale.value));
const percent_format = computed(
  () => new Intl.NumberFormat(locale.value, { style: "percent", maximumFractionDigits: 0 }),
);
const format = (value: number) => number_format.value.format(value);

const sum = (series: AdminDailySeries | undefined) =>
  Object.values(series ?? {}).reduce(
    (total, values) => total + values.reduce<number>((acc, value) => acc + (value ?? 0), 0),
    0,
  );

const SERVICE_LABELS = { youtube: "YouTube", twitch: "Twitch" };
const ACTIVE_LABELS = computed(() => ({
  "1d": t("admin.stats.active.1d"),
  "7d": t("admin.stats.active.7d"),
  "30d": t("admin.stats.active.30d"),
}));
const PAGE_LABELS = computed(() =>
  Object.fromEntries(
    ["home", "videos", "video", "channel", "settings"].map((page) => [
      page,
      t(`admin.stats.pages.${page}`),
    ]),
  ),
);

const user_stats = computed(() => {
  const totals = stats.value?.totals;
  if (!totals) {
    return [];
  }
  return [
    { label: t("admin.stats.users.total"), value: format(totals.users_total) },
    {
      label: t("admin.stats.users.onboarded"),
      value: format(totals.users_onboarded),
      hint: percent_format.value.format(
        totals.users_total ? totals.users_onboarded / totals.users_total : 0,
      ),
    },
    { label: ACTIVE_LABELS.value["1d"], value: format(totals.users_active_1d) },
    { label: ACTIVE_LABELS.value["7d"], value: format(totals.users_active_7d) },
    { label: ACTIVE_LABELS.value["30d"], value: format(totals.users_active_30d) },
  ];
});

const usage_stats = computed(() => [
  { label: t("admin.stats.usage.started"), value: format(sum(stats.value?.playback_started)) },
  {
    label: t("admin.stats.usage.watch_hours"),
    value: format(Math.round(sum(stats.value?.watch_minutes) / 60)),
  },
  { label: t("admin.stats.usage.completed"), value: format(sum(stats.value?.playback_completed)) },
  { label: t("admin.stats.usage.pageviews"), value: format(sum(stats.value?.pageviews)) },
]);

const content_stats = computed(() => {
  const totals = stats.value?.totals;
  if (!totals) {
    return [];
  }
  return [
    {
      label: t("admin.stats.content.channels", { service: "YouTube" }),
      value: format(totals.channels.youtube),
    },
    {
      label: t("admin.stats.content.channels", { service: "Twitch" }),
      value: format(totals.channels.twitch),
    },
    {
      label: t("admin.stats.content.videos", { service: "YouTube" }),
      value: format(totals.videos.youtube),
    },
    {
      label: t("admin.stats.content.videos", { service: "Twitch" }),
      value: format(totals.videos.twitch),
    },
  ];
});
</script>

<template>
  <div v-if="stats" class="space-y-10 pb-8">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <h1 class="page-title">{{ t("admin.nav.dashboard") }}</h1>
      <p class="text-ui-text-muted text-sm">{{ t("admin.stats.period") }}</p>
    </div>

    <NuxtLink
      to="/admin/sync"
      class="flex items-center gap-3 rounded-2xl p-4 text-sm transition-colors"
      :class="
        stats.alerts.length
          ? 'bg-[#dc3c3d]/10 shadow-[0_0_0_1px_rgb(220_60_61/0.35)]'
          : 'bg-ui-bg hover:bg-ui-text/[0.03] shadow-[0_0_0_1px_var(--ui-border)]'
      "
      role="status"
    >
      <Icon
        :name="stats.alerts.length ? 'lucide:triangle-alert' : 'lucide:circle-check'"
        class="shrink-0 text-lg"
        :class="stats.alerts.length ? 'text-[#dc3c3d]' : 'text-[#0aac23]'"
      />
      <span class="text-ui-text flex-1">
        {{
          stats.alerts.length
            ? t("admin.sync.alerts.title", { count: stats.alerts.length })
            : t("admin.sync.alerts.none")
        }}
      </span>
      <Icon name="lucide:chevron-right" class="text-ui-text-muted" />
    </NuxtLink>

    <AdminSection :title="t('admin.stats.sections.users')">
      <dl class="divide-ui-border grid grid-cols-2 divide-x divide-y sm:grid-cols-5 sm:divide-y-0">
        <AdminStat v-for="stat in user_stats" :key="stat.label" v-bind="stat" />
      </dl>
    </AdminSection>

    <div class="grid gap-10 xl:grid-cols-2">
      <AdminSection :title="t('admin.stats.charts.signups')">
        <AdminDailyChart
          :days="stats.days"
          :series="stats.signups"
          :labels="{ users: t('admin.stats.charts.signups') }"
          :label="t('admin.stats.charts.signups')"
        />
      </AdminSection>
      <AdminSection
        :title="t('admin.stats.charts.active_users')"
        :description="t('admin.stats.charts.snapshot_description')"
      >
        <AdminDailyChart
          kind="line"
          :days="stats.days"
          :series="stats.active_users"
          :labels="ACTIVE_LABELS"
          :label="t('admin.stats.charts.active_users')"
        >
          <template #empty>{{ t("admin.stats.no_data") }}</template>
        </AdminDailyChart>
      </AdminSection>
    </div>

    <AdminSection
      :title="t('admin.stats.sections.usage')"
      :description="t('admin.stats.usage_description')"
    >
      <dl class="divide-ui-border grid grid-cols-2 divide-x divide-y sm:grid-cols-4 sm:divide-y-0">
        <AdminStat v-for="stat in usage_stats" :key="stat.label" v-bind="stat" />
      </dl>
    </AdminSection>

    <div class="grid gap-10 xl:grid-cols-2">
      <AdminSection :title="t('admin.stats.charts.playback_started')">
        <AdminDailyChart
          :days="stats.days"
          :series="stats.playback_started"
          :labels="SERVICE_LABELS"
          :label="t('admin.stats.charts.playback_started')"
        >
          <template #empty>{{ t("admin.stats.no_data") }}</template>
        </AdminDailyChart>
      </AdminSection>
      <AdminSection :title="t('admin.stats.charts.watch_minutes')">
        <AdminDailyChart
          :days="stats.days"
          :series="stats.watch_minutes"
          :labels="SERVICE_LABELS"
          :label="t('admin.stats.charts.watch_minutes')"
        >
          <template #empty>{{ t("admin.stats.no_data") }}</template>
        </AdminDailyChart>
      </AdminSection>
    </div>

    <AdminSection :title="t('admin.stats.charts.pageviews')">
      <AdminDailyChart
        :days="stats.days"
        :series="stats.pageviews"
        :labels="PAGE_LABELS"
        :label="t('admin.stats.charts.pageviews')"
      >
        <template #empty>{{ t("admin.stats.no_data") }}</template>
      </AdminDailyChart>
    </AdminSection>

    <AdminSection :title="t('admin.stats.sections.content')">
      <dl class="divide-ui-border grid grid-cols-2 divide-x divide-y sm:grid-cols-4 sm:divide-y-0">
        <AdminStat v-for="stat in content_stats" :key="stat.label" v-bind="stat" />
      </dl>
    </AdminSection>

    <div class="grid gap-10 xl:grid-cols-2">
      <AdminSection
        :title="t('admin.stats.charts.videos_inserted')"
        :description="t('admin.stats.charts.videos_inserted_description')"
      >
        <AdminDailyChart
          :days="stats.days"
          :series="stats.videos_inserted"
          :labels="SERVICE_LABELS"
          :label="t('admin.stats.charts.videos_inserted')"
        >
          <template #empty>{{ t("admin.stats.no_data") }}</template>
        </AdminDailyChart>
      </AdminSection>

      <AdminSection :title="t('admin.stats.most_followed')">
        <ol class="divide-ui-border divide-y">
          <li
            v-for="channel in stats.most_followed"
            :key="channel.id"
            class="hover:bg-ui-text/[0.03] relative flex items-center gap-3 p-3 transition-colors"
          >
            <img
              :src="channel.logo"
              alt=""
              width="32"
              height="32"
              class="size-8 shrink-0 rounded-full object-cover"
            />
            <div class="min-w-0 flex-1">
              <NuxtLink
                :to="`/admin/channels/${channel.id}`"
                class="text-ui-text block truncate after:absolute after:inset-0"
              >
                {{ channel.name }}
              </NuxtLink>
              <p class="text-ui-text-muted text-xs">{{ SERVICE_LABELS[channel.service] }}</p>
            </div>
            <span class="text-ui-text-muted text-sm tabular-nums">
              {{ t("admin.stats.followers", channel.followers) }}
            </span>
          </li>
        </ol>
      </AdminSection>
    </div>
  </div>
</template>
