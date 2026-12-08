<script lang="ts" setup>
const { t } = useI18n();
const route = useRoute();

useMeta({ title: () => t("nav.settings") });
useOAuthRedirectionHandler();
usePageNavigation()([{ label: t("nav.settings"), icon: "lucide:settings" }]);

const tabs = computed(() => [
  { to: "/settings", label: t("settings.tabs.account"), exact: true },
  { to: "/settings/security", label: t("settings.tabs.security") },
  { to: "/settings/billing", label: t("settings.tabs.billing") },
  { to: "/settings/appearance", label: t("settings.tabs.appearance") },
]);

const is_active = (tab: { to: string; exact?: boolean }) =>
  tab.exact ? route.path === tab.to : route.path.startsWith(tab.to);
</script>

<template>
  <div class="w-full pb-8">
    <h1 class="page-title">{{ t("settings.heading") }}</h1>

    <nav
      class="bg-ui-text/[0.06] ring-ui-text/10 mt-6 inline-flex max-w-full overflow-x-auto rounded-full p-1 ring-1 ring-inset"
      role="tablist"
      :aria-label="t('settings.heading')"
    >
      <RouterLink
        v-for="tab in tabs"
        :key="tab.to"
        :to="tab.to"
        role="tab"
        :aria-selected="is_active(tab)"
        class="inline-flex h-8 shrink-0 items-center rounded-full px-3 text-[13px] font-medium transition-colors"
        :class="
          is_active(tab)
            ? 'bg-ui-bg text-ui-text shadow-sm'
            : 'text-ui-text-muted hover:text-ui-text'
        "
      >
        {{ tab.label }}
      </RouterLink>
    </nav>

    <div class="mt-8">
      <NuxtPage />
    </div>
  </div>
</template>
