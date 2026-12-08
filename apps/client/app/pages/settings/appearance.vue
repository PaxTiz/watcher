<script lang="ts" setup>
const { t } = useI18n();

const themes = useWatcherThemes();
const locales = useWatcherLocales();

const preferences = computed(() => [
  {
    label: t("theme.label"),
    value: themes.colorMode.preference,
    options: themes.options.value,
    select: themes.changeTheme,
  },
  {
    label: t("language.label"),
    value: locales.locale.value,
    options: locales.options,
    select: locales.changeLocale,
  },
]);
</script>

<template>
  <div class="space-y-10">
    <SettingsSection :title="t('settings.interface')">
      <SettingsRow
        v-for="preference in preferences"
        :key="preference.label"
        :title="preference.label"
      >
        <div
          class="bg-ui-text/[0.06] ring-ui-text/10 inline-flex rounded-full p-1 ring-1 ring-inset"
          role="radiogroup"
          :aria-label="preference.label"
        >
          <button
            v-for="option in preference.options"
            :key="option.value"
            type="button"
            role="radio"
            :aria-checked="preference.value === option.value"
            class="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors"
            :class="
              preference.value === option.value
                ? 'bg-ui-bg text-ui-text shadow-sm'
                : 'text-ui-text-muted hover:text-ui-text'
            "
            @click="preference.select(option.value)"
          >
            <Icon :name="option.icon" />
            {{ option.label }}
          </button>
        </div>
      </SettingsRow>
    </SettingsSection>
  </div>
</template>
