<script lang="ts" setup>
const { t, locale } = useI18n();

const format_date = (timestamp: number) =>
  new Intl.DateTimeFormat(locale.value, { dateStyle: "long" }).format(timestamp);

const invoices = [
  { id: 3, timestamp: Date.now() - 30 * 24 * 60 * 60 * 1000, label: "label", amount: "9,00 €" },
  { id: 2, timestamp: Date.now() - 60 * 24 * 60 * 60 * 1000, label: "label", amount: "9,00 €" },
  {
    id: 1,
    timestamp: Date.now() - 90 * 24 * 60 * 60 * 1000,
    label: "label_promo",
    amount: "6,30 €",
  },
].map((invoice) => ({
  ...invoice,
  label: t(`settings.billing.invoices.${invoice.label}`, { plan: "Advanced" }),
}));
</script>

<template>
  <SettingsSection
    :title="t('settings.billing.invoices.title')"
    :description="t('settings.billing.invoices.description')"
  >
    <SettingsRow v-for="invoice in invoices" :key="invoice.id" :title="invoice.label">
      <template #icon>
        <span
          class="bg-ui-text/[0.06] text-ui-text-muted flex size-10 shrink-0 items-center justify-center rounded-xl"
        >
          <Icon name="lucide:receipt" class="text-lg" />
        </span>
      </template>

      <template #description>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-1.5 rounded-full bg-green-500" />
          {{ t("settings.billing.invoices.paid") }} · {{ format_date(invoice.timestamp) }}
        </span>
      </template>

      <span class="text-ui-text-muted text-sm tabular-nums">{{ invoice.amount }}</span>

      <WatcherButton
        icon="lucide:download"
        size="sm"
        color="ghost"
        :aria-label="t('settings.billing.invoices.download')"
        :title="t('settings.billing.invoices.download')"
      />
    </SettingsRow>
  </SettingsSection>
</template>
