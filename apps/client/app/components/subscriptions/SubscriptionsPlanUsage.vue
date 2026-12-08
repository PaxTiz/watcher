<script lang="ts" setup>
const { t } = useI18n();

const { data: subscriptions } = useSubscriptions();
const { plans, current_plan } = usePlan();

const used = computed(() => subscriptions.value?.length ?? 0);
const limit = computed(() => plans[current_plan.value].channels);
const ratio = computed(() =>
  Number.isFinite(limit.value) ? Math.min(1, used.value / limit.value) : 1,
);
const is_at_limit = computed(() => used.value >= limit.value);
const is_near_limit = computed(() => !is_at_limit.value && ratio.value >= 0.8);
const is_visible = computed(() => is_at_limit.value || is_near_limit.value);
</script>

<template>
  <div v-if="is_visible" class="border-ui-border shrink-0 border-t px-3 py-3">
    <div class="flex items-center justify-between gap-2 text-[13px]">
      <span class="text-ui-text-muted tabular-nums">
        {{ t("subscriptions.plan_usage.count", { used, limit: isFinite(limit) ? limit : "∞" }) }}
      </span>
      <NuxtLink to="/settings/billing" class="text-ui-text-muted hover:text-ui-text shrink-0">
        {{ t("subscriptions.plan_usage.manage") }}
      </NuxtLink>
    </div>

    <div class="bg-ui-text/[0.08] mt-2 h-1 overflow-hidden rounded-full">
      <div
        class="h-full rounded-full transition-all"
        :class="is_at_limit ? 'bg-red-500/70' : 'bg-amber-500/70'"
        :style="{ width: `${Math.round(ratio * 100)}%` }"
      />
    </div>

    <p class="text-ui-text-muted mt-2 text-xs leading-snug">
      {{
        t(
          is_at_limit
            ? "subscriptions.plan_usage.limit_reached"
            : "subscriptions.plan_usage.near_limit",
        )
      }}
    </p>
  </div>
</template>
