<script lang="ts" setup>
import { barY, defineChart, lineY, stack } from "@tanstack/charts";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { scaleUtc } from "@tanstack/charts/scales/time";
import { tooltip } from "@tanstack/charts/tooltip";
import { Chart } from "@tanstack/charts/vue";
import type { AdminDailySeries } from "@watcher/common";

type Row = { day: Date; key: string; value: number | null };

const {
  days,
  series,
  labels,
  kind = "bar",
  label,
} = defineProps<{
  days: Array<string>;
  series: AdminDailySeries;
  labels: Record<string, string>;
  kind?: "bar" | "line";
  label: string;
}>();

const { t, locale } = useI18n();

const SLOTS = ["1", "2", "3", "4", "5"];

const keys = computed(() => Object.keys(series));
const colors = computed(() => keys.value.map((_, index) => `var(--admin-series-${SLOTS[index]})`));

const rows = computed<Array<Row>>(() =>
  keys.value.flatMap((key) =>
    days.map((day, index) => ({ day: new Date(day), key, value: series[key]![index] ?? null })),
  ),
);

const is_empty = computed(() => rows.value.every((row) => !row.value));

const HALF_DAY = 12 * 60 * 60 * 1000;
const x_domain = computed(() => [
  new Date(new Date(days[0]!).getTime() - HALF_DAY),
  new Date(new Date(days.at(-1)!).getTime() + HALF_DAY),
]);

const tick_format = computed(
  () =>
    new Intl.DateTimeFormat(locale.value, { day: "2-digit", month: "2-digit", timeZone: "UTC" }),
);
const title_format = computed(
  () =>
    new Intl.DateTimeFormat(locale.value, {
      weekday: "short",
      day: "2-digit",
      month: "long",
      timeZone: "UTC",
    }),
);
const number_format = computed(() => new Intl.NumberFormat(locale.value));

const definition = computed(() =>
  defineChart({
    marks: [
      kind === "bar"
        ? barY(rows.value, {
            x: "day",
            y: (row) => row.value ?? 0,
            z: "key",
            color: "key",
            layout: stack({ order: keys.value }),
            radius: { end: 4 },
            maxThickness: 16,
            inset: 1,
          })
        : lineY(rows.value, {
            x: "day",
            y: "value",
            z: "key",
            color: "key",
            strokeWidth: 2,
          }),
    ],
    scales: {
      x: {
        scale: scaleUtc().domain(x_domain.value),
        axis: {
          line: false,
          ticks: {
            count: 6,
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
    color: { domain: keys.value, range: colors.value },
    focus: "group-x",
    tooltip: {
      use: tooltip,
      className: "admin-chart-tooltip",
      content: (points) => {
        const datum = points[0]?.datum as Row | undefined;
        return {
          title: datum ? title_format.value.format(datum.day) : "",
          rows: points.map((point) => {
            const row = point.datum as Row;
            return {
              label: labels[row.key] ?? row.key,
              value: row.value === null ? "—" : number_format.value.format(row.value),
              color: point.color,
            };
          }),
        };
      },
    },
  }),
);
</script>

<template>
  <div class="admin-chart space-y-3 p-4">
    <ul v-if="keys.length > 1" class="text-ui-text-muted flex flex-wrap gap-4 text-xs">
      <li v-for="(key, index) in keys" :key="key" class="flex items-center gap-1.5">
        <span
          class="size-2.5"
          :class="kind === 'bar' ? 'rounded-sm' : 'h-0.5 rounded-full'"
          :style="{ background: colors[index] }"
        />
        {{ labels[key] ?? key }}
      </li>
    </ul>

    <Chart :definition="definition" :aria-label="label" :height="180" />
    <p v-if="is_empty" class="text-ui-text-muted -mt-24 mb-20 text-center text-sm">
      <slot name="empty" />
    </p>

    <details class="text-xs">
      <summary class="text-ui-text-muted hover:text-ui-text cursor-pointer select-none">
        {{ t("admin.stats.show_data") }}
      </summary>
      <div class="mt-2 max-h-64 overflow-auto">
        <table class="w-full tabular-nums">
          <thead class="text-ui-text-muted text-left">
            <tr>
              <th class="py-1 pr-4 font-normal">{{ t("admin.stats.day") }}</th>
              <th v-for="key in keys" :key="key" class="py-1 pr-4 text-right font-normal">
                {{ labels[key] ?? key }}
              </th>
            </tr>
          </thead>
          <tbody class="text-ui-text">
            <tr v-for="(day, index) in days" :key="day">
              <td class="py-0.5 pr-4">{{ tick_format.format(new Date(day)) }}</td>
              <td v-for="key in keys" :key="key" class="py-0.5 pr-4 text-right">
                {{
                  series[key]![index] === null ? "—" : number_format.format(series[key]![index]!)
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  </div>
</template>

<style>
.admin-chart {
  --ts-chart-tooltip-background: var(--ui-bg);
  --ts-chart-tooltip-color: var(--ui-text);
  --ts-chart-tooltip-border: 1px solid var(--ui-border);
  --ts-chart-tooltip-border-radius: 0.5rem;
  --ts-chart-tooltip-font: 500 0.75rem/1.4 var(--font-sans);
  --admin-series-1: #257de0;
  --admin-series-2: #f47230;
  --admin-series-3: #00b894;
  --admin-series-4: #f2a600;
  --admin-series-5: #ee7fac;

  color: var(--ui-text-muted);
}

.dark .admin-chart {
  --ts-chart-tooltip-background: var(--ui-bg);
  --ts-chart-tooltip-color: var(--ui-text);
  --ts-chart-tooltip-border: 1px solid var(--ui-border);
  --ts-chart-tooltip-border-radius: 0.5rem;
  --ts-chart-tooltip-font: 500 0.75rem/1.4 var(--font-sans);
  --admin-series-1: #338ced;
  --admin-series-2: #e76624;
  --admin-series-3: #00a888;
  --admin-series-4: #d28e05;
  --admin-series-5: #e24d8b;
}
</style>
