<script lang="ts" setup>
import type { PlanId } from "~/composables/usePlan";

const { plan_id } = defineProps<{ plan_id: PlanId }>();

const emit = defineEmits<{ close: [boolean | undefined] }>();

const { t } = useI18n();
const { plans, current_plan, promo, promo_price, format_price } = usePlan();

const plan = plans[plan_id];
const plan_name = computed(() => t(`settings.billing.plans.${plan_id}.name`));

// The launch promo only incentivizes upgrading to a more expensive plan.
const has_promo = computed(() => plan.monthly_price > plans[current_plan.value].monthly_price);
</script>

<template>
  <WatcherModal :ui="{ body: 'w-full max-w-[420px]' }">
    <h2 class="text-ui-text text-lg font-semibold">
      {{ t("settings.billing.checkout.title", { plan: plan_name }) }}
    </h2>
    <p class="text-ui-text-muted mt-2 text-sm">{{ t("settings.billing.checkout.period") }}</p>

    <div class="bg-ui-text/[0.06] mt-5 space-y-2.5 rounded-xl p-4 text-sm">
      <div v-if="has_promo" class="flex items-center justify-between gap-3">
        <span class="text-ui-text-muted">
          {{ t("settings.billing.checkout.promo_months", { months: promo.months }) }}
        </span>
        <span class="text-ui-text tabular-nums">{{ format_price(promo_price(plan_id)) }}/mois</span>
      </div>
      <div class="flex items-center justify-between gap-3">
        <span class="text-ui-text-muted">{{
          has_promo
            ? t("settings.billing.checkout.after")
            : t("settings.billing.checkout.price_label")
        }}</span>
        <span class="text-ui-text tabular-nums">{{ format_price(plan.monthly_price) }}/mois</span>
      </div>
    </div>

    <p class="text-ui-text-muted mt-4 text-xs leading-relaxed">
      {{
        has_promo
          ? t("settings.billing.checkout.renewal", {
              months: promo.months,
              price: format_price(plan.monthly_price),
            })
          : t("settings.billing.checkout.renewal_no_promo", {
              price: format_price(plan.monthly_price),
            })
      }}
    </p>

    <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <WatcherButton :label="t('common.cancel')" color="ghost" @click="emit('close', undefined)" />
      <WatcherButton
        :label="t('settings.billing.checkout.continue')"
        color="solid"
        @click="emit('close', true)"
      />
    </div>
  </WatcherModal>
</template>
