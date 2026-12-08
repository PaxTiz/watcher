<script lang="ts" setup>
import { toast } from "vue-sonner";

import { LazyPlanCheckoutModal } from "#components";
import type { PlanId } from "~/composables/usePlan";

const { t } = useI18n();

const { data: subscriptions } = useSubscriptions();
const {
  plan_ids,
  plans,
  current_plan,
  renewal_at,
  is_current,
  is_paid,
  promo_price,
  format_date,
  format_price,
} = usePlan();
const overlay = useWatcherOverlay();

const FEATURE_KEYS: Record<PlanId, string[]> = {
  free: ["channels", "depth", "core"],
  basic: ["channels", "depth", "reminders", "filters"],
  advanced: ["channels", "depth", "guests", "filters"],
  pro: ["channels", "depth", "beta"],
};

const plans_view = computed(() =>
  plan_ids.map((id) => ({
    id,
    name: t(`settings.billing.plans.${id}.name`),
    price: format_price(plans[id].monthly_price),
    promo: format_price(promo_price(id)),
    features: FEATURE_KEYS[id].map((key) => t(`settings.billing.plans.${id}.features.${key}`)),
    is_current: is_current(id),
    has_promo:
      is_paid(id) &&
      !is_current(id) &&
      plans[id].monthly_price > plans[current_plan.value].monthly_price,
    is_downgrade: plans[id].monthly_price < plans[current_plan.value].monthly_price,
  })),
);

const used_channels = computed(() => subscriptions.value?.length ?? 0);
const channel_limit = computed(() => plans[current_plan.value].channels);
const usage_ratio = computed(() =>
  Number.isFinite(channel_limit.value) ? Math.min(1, used_channels.value / channel_limit.value) : 1,
);
const is_at_limit = computed(() => used_channels.value >= channel_limit.value);
const is_near_limit = computed(() => !is_at_limit.value && usage_ratio.value >= 0.8);

const open_checkout = async (plan_id: PlanId) => {
  const confirmed = await overlay.create(LazyPlanCheckoutModal).open({ plan_id }).result;
  if (confirmed) {
    toast.info(t("settings.billing.checkout.stub"));
  }
};
</script>

<template>
  <SettingsSection
    :title="t('settings.billing.title')"
    :description="t('settings.billing.description')"
  >
    <SettingsRow :title="t(`settings.billing.plans.${current_plan}.name`)">
      <template #icon>
        <span
          class="bg-alt/10 text-alt flex size-10 shrink-0 items-center justify-center rounded-xl"
        >
          <Icon name="lucide:badge-check" class="text-lg" />
        </span>
      </template>

      <template #description>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-1.5 rounded-full bg-green-500" />
          <template v-if="is_paid(current_plan)">
            {{
              t("settings.billing.current_plan.renews_on", {
                date: format_date(renewal_at),
                price: format_price(plans[current_plan].monthly_price),
              })
            }}
          </template>
          <template v-else>
            {{ t("settings.billing.current_plan.free") }}
          </template>
        </span>
      </template>

      <WatcherButton
        v-if="is_paid(current_plan)"
        :label="t('settings.billing.current_plan.manage')"
        size="sm"
        color="ghost"
      />
    </SettingsRow>

    <SettingsRow :title="t('settings.billing.usage.title')">
      <div class="flex items-center gap-3">
        <div class="bg-ui-text/[0.08] h-1.5 w-32 overflow-hidden rounded-full">
          <div
            class="h-full rounded-full transition-all"
            :class="is_at_limit ? 'bg-red-500' : is_near_limit ? 'bg-amber-500' : 'bg-alt'"
            :style="{ width: `${Math.round(usage_ratio * 100)}%` }"
          />
        </div>
        <span class="text-ui-text-muted text-sm tabular-nums">
          {{
            Number.isFinite(channel_limit)
              ? t("settings.billing.usage.count", { used: used_channels, limit: channel_limit })
              : t("settings.billing.usage.unlimited", { used: used_channels })
          }}
        </span>
      </div>
    </SettingsRow>

    <div class="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
      <article
        v-for="plan in plans_view"
        :key="plan.id"
        class="flex flex-col gap-3 rounded-2xl p-4 ring-1 ring-inset"
        :class="plan.is_current ? 'bg-alt/[0.04] ring-alt/40' : 'ring-ui-text/10'"
      >
        <div class="flex min-h-6 items-center justify-between gap-2">
          <p class="text-ui-text text-sm font-medium">{{ plan.name }}</p>
          <span
            v-if="plan.is_current"
            class="bg-alt/10 text-alt inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
          >
            <Icon name="lucide:check" class="text-xs" />
            {{ t("settings.billing.current_plan.badge") }}
          </span>
        </div>

        <div>
          <p class="flex items-baseline gap-1.5">
            <template v-if="plan.has_promo">
              <span class="text-ui-text text-2xl font-semibold">{{ plan.promo }}</span>
              <span class="text-ui-text-muted text-sm line-through">{{ plan.price }}</span>
            </template>
            <template v-else>
              <span class="text-ui-text text-2xl font-semibold">{{ plan.price }}</span>
            </template>
            <span class="text-ui-text-muted text-sm">{{
              t("settings.billing.plans.per_month")
            }}</span>
          </p>
          <p v-if="plan.has_promo" class="text-ui-text-muted mt-0.5 text-xs">
            {{ t("settings.billing.plans.promo_caption", { price: plan.price }) }}
          </p>
        </div>

        <ul class="flex flex-1 flex-col gap-1.5">
          <li
            v-for="feature in plan.features"
            :key="feature"
            class="text-ui-text-muted flex items-start gap-1.5 text-[13px]"
          >
            <Icon name="lucide:check" class="mt-0.5 size-3.5 shrink-0" />
            {{ feature }}
          </li>
        </ul>

        <WatcherButton
          :label="
            plan.is_current
              ? t('settings.billing.current_plan.badge')
              : plan.is_downgrade
                ? t('settings.billing.plans.downgrade')
                : t('settings.billing.plans.choose')
          "
          size="sm"
          :color="plan.is_current ? 'neutral' : 'solid'"
          :disabled="plan.is_current"
          class="w-full justify-center"
          @click="open_checkout(plan.id)"
        />
      </article>
    </div>
  </SettingsSection>
</template>
