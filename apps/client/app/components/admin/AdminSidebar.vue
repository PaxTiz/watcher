<script lang="ts" setup>
const { t } = useI18n();
const route = useRoute();

const nav_items = computed(() => [
  {
    label: t("admin.nav.dashboard"),
    to: "/admin",
    icon: "lucide:layout-dashboard",
    active: route.path === "/admin",
  },
  {
    label: t("admin.nav.sync"),
    to: "/admin/sync",
    icon: "lucide:activity",
    active: route.path === "/admin/sync",
  },
  {
    label: t("admin.nav.users"),
    to: "/admin/users",
    icon: "lucide:users",
    active: route.path.startsWith("/admin/users"),
  },
  {
    label: t("admin.nav.channels"),
    to: "/admin/channels",
    icon: "lucide:tv",
    active: route.path.startsWith("/admin/channels"),
  },
  {
    label: t("admin.nav.videos"),
    to: "/admin/videos",
    icon: "lucide:clapperboard",
    active: route.path.startsWith("/admin/videos"),
  },
]);
</script>

<template>
  <aside class="text-ui-text flex flex-col lg:w-64">
    <div class="flex h-14 shrink-0 items-center gap-3 px-4">
      <WatcherLogo class="h-7" />
      <span class="text-ui-text-muted text-xs font-medium tracking-wide uppercase">
        {{ t("admin.title") }}
      </span>
    </div>

    <nav
      class="flex shrink-0 gap-0.5 overflow-x-auto px-3 pb-2 lg:flex-col lg:pb-0"
      :aria-label="t('admin.nav.label')"
    >
      <NuxtLink
        v-for="item in nav_items"
        :key="item.icon"
        :to="item.to"
        :aria-current="item.active ? 'page' : undefined"
        class="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors"
        :class="
          item.active
            ? 'text-ui-text [&_svg]:text-alt bg-ui-text/10 font-medium'
            : 'text-ui-text-muted hover:text-ui-text hover:bg-ui-text/[0.06]'
        "
      >
        <Icon :name="item.icon" class="shrink-0 text-lg" />
        <span>{{ item.label }}</span>
      </NuxtLink>
    </nav>

    <div class="border-ui-text/10 mt-auto hidden shrink-0 space-y-0.5 border-t p-3 lg:block">
      <NuxtLink
        to="/"
        class="text-ui-text-muted hover:text-ui-text hover:bg-ui-text/[0.06] flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors"
      >
        <Icon name="lucide:arrow-left" class="shrink-0 text-lg" />
        <span>{{ t("admin.nav.back_to_app") }}</span>
      </NuxtLink>

      <UserDropdown />
    </div>
  </aside>
</template>
