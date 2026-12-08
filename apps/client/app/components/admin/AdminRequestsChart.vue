<script lang="ts" setup>
import { barY, defineChart, stack } from "@tanstack/charts";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { scaleUtc } from "@tanstack/charts/scales/time";
import { tooltip } from "@tanstack/charts/tooltip";
import { Chart } from "@tanstack/charts/vue";
import type { AdminRequestsResource } from "@watcher/common";

type Hour = AdminRequestsResource["hours"][number];
type Status = "succeeded" | "failed";
type Row = { hour: Date; status: Status; count: number; rate_limited: number };

const { hours } = defineProps<{ hours: Array<Hour> }>();

const { t, locale } = useI18n();

const STATUSES: Array<Status> = ["succeeded", "failed"];

const rows = computed<Array<Row>>(() =>
  hours.flatMap((hour) => {
    const date = new Date(hour.hour);
    return [
      {
        hour: date,
        status: "succeeded",
        count: hour.requests - hour.failures,
        rate_limited: hour.rate_limited,
      },
      { hour: date, status: "failed", count: hour.failures, rate_limited: hour.rate_limited },
    ];
  }),
);

const is_long_period = computed(() => hours.length > 48);

const tick_format = computed(
  () =>
    new Intl.DateTimeFormat(
      locale.value,
      is_long_period.value
        ? { day: "2-digit", month: "2-digit" }
        : { hour: "2-digit", minute: "2-digit" },
    ),
);
const title_format = computed(
  () =>
    new Intl.DateTimeFormat(locale.value, {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }),
);
const number_format = computed(() => new Intl.NumberFormat(locale.value));

const HALF_HOUR = 30 * 60 * 1000;
const x_domain = computed(() => {
  const first = hours[0] ? new Date(hours[0].hour).getTime() : Date.now();
  const last = hours.at(-1) ? new Date(hours.at(-1)!.hour).getTime() : Date.now();
  return [new Date(first - HALF_HOUR), new Date(last + HALF_HOUR)];
});

const definition = computed(() =>
  defineChart({
    marks: [
      barY(rows.value, {
        x: "hour",
        y: "count",
        z: "status",
        color: "status",
        layout: stack({ order: STATUSES }),
        radius: { end: 4 },
        maxThickness: 24,
        inset: 1,
      }),
    ],
    scales: {
      x: {
        scale: scaleUtc().domain(x_domain.value),
        axis: {
          line: false,
          ticks: {
            count: is_long_period.value ? 7 : 8,
            line: false,
            format: (value: Date) => tick_format.value.format(value),
          },
        },
      },
      y: {
        scale: scaleLinear,
        nice: true,
        grid: { stroke: "var(--ui-border)", strokeWidth: 1 },
        axis: {
          line: false,
          ticks: {
            count: 4,
            line: false,
            format: (value: number) => number_format.value.format(value),
          },
        },
      },
    },
    color: {
      domain: STATUSES,
      range: ["var(--admin-chart-succeeded)", "var(--admin-chart-failed)"],
    },
    focus: "group-x",
    tooltip: {
      use: tooltip,
      className: "admin-chart-tooltip",
      content: (points) => {
        const datum = points[0]?.datum as Row | undefined;
        return {
          title: datum ? title_format.value.format(datum.hour) : "",
          rows: [
            ...points.map((point) => {
              const row = point.datum as Row;
              return {
                label: t(`admin.sync.requests.${row.status}`),
                value: number_format.value.format(row.count),
                color: point.color,
              };
            }),
            ...(datum?.rate_limited
              ? [{ label: "429", value: number_format.value.format(datum.rate_limited) }]
              : []),
          ],
        };
      },
    },
  }),
);
</script>

<template>
  <div class="admin-chart space-y-3">
    <ul class="text-ui-text-muted flex gap-4 text-xs">
      <li v-for="status in STATUSES" :key="status" class="flex items-center gap-1.5">
        <span class="size-2.5 rounded-sm" :style="{ background: `var(--admin-chart-${status})` }" />
        {{ t(`admin.sync.requests.${status}`) }}
      </li>
    </ul>

    <Chart
      :definition="definition"
      :aria-label="t('admin.sync.requests.chart_label')"
      :height="200"
    />
  </div>
</template>

<style>
.admin-chart {
  --admin-chart-succeeded: #257de0;
  --admin-chart-failed: #dc3c3d;
  --ts-chart-tooltip-background: var(--ui-bg);
  --ts-chart-tooltip-color: var(--ui-text);
  --ts-chart-tooltip-border: 1px solid var(--ui-border);
  --ts-chart-tooltip-border-radius: 0.5rem;
  --ts-chart-tooltip-font: 500 0.75rem/1.4 var(--font-sans);

  color: var(--ui-text-muted);
}

.dark .admin-chart {
  --admin-chart-succeeded: #338ced;
}
</style>
