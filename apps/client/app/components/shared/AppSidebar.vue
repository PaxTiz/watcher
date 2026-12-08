<script lang="ts" setup>
import type { SubscriptionResource } from "@watcher/common";
import { differenceInHours } from "date-fns";
import type { RouteLocationRaw } from "vue-router";

import type { ShortcutName } from "~/utils/shortcuts";

const { collapsed = false } = defineProps<{ collapsed?: boolean }>();
const emit = defineEmits<{ toggle: [] }>();

const { t } = useI18n();
const route = useRoute();
const { search, go_to_results, clear_search } = useGlobalSearch();
const { open_search } = useSearchPalette();
const { hint } = useShortcutHints();
const { favorites, others } = useSubscriptions();

const close_overlay = inject<(() => void) | undefined>("__CLOSE__", undefined);

const open_search_and_close_nav = () => {
  close_overlay?.();
  open_search();
};

const is_favorites_feed = computed(
  () => route.path === "/videos" && route.query.is_favorite === "true",
);

const nav_items = computed<
  Array<{
    label: string;
    to: RouteLocationRaw;
    icon: string;
    active: boolean;
    shortcut?: ShortcutName;
  }>
>(() => [
  { label: t("nav.home"), to: "/", icon: "lucide:house", active: route.path === "/" },
  {
    label: t("nav.videos"),
    to: "/videos",
    icon: "lucide:clapperboard",
    shortcut: "videos",
    active: route.path === "/videos" && !is_favorites_feed.value,
  },
  {
    label: t("nav.favorites"),
    to: { path: "/videos", query: { is_favorite: "true" } },
    icon: "lucide:star",
    shortcut: "favorites",
    active: is_favorites_feed.value,
  },
]);

const rail_subscriptions = computed(() => [...favorites.value, ...others.value].slice(0, 12));

const has_new_video = (sub: SubscriptionResource) => {
  return !!sub.last_video_at && differenceInHours(new Date(), sub.last_video_at) < 24;
};
</script>

<template>
  <aside
    class="text-ui-text flex flex-col transition-[width] duration-300 ease-out motion-reduce:transition-none"
    :class="collapsed ? 'w-[68px]' : 'w-64'"
  >
    <div
      class="flex h-14 shrink-0 items-center gap-2 px-3.5"
      :class="{ 'justify-center px-0': collapsed }"
    >
      <WatcherLogo v-if="!collapsed" class="ml-1 h-7" />
      <button
        type="button"
        class="text-ui-text-muted hover:bg-ui-text/10 hover:text-ui-text flex size-9 items-center justify-center rounded-lg transition-colors"
        :class="{ 'ml-auto': !collapsed }"
        :aria-label="t(collapsed ? 'nav.expand_sidebar' : 'nav.collapse_sidebar')"
        :title="hint(t(collapsed ? 'nav.expand' : 'nav.collapse'), 'toggle_sidebar')"
        @click="emit('toggle')"
      >
        <Icon
          :name="collapsed ? 'lucide:panel-left-open' : 'lucide:panel-left-close'"
          class="text-lg"
        />
      </button>
    </div>

    <div class="shrink-0 px-3 pb-2">
      <button
        v-if="collapsed"
        type="button"
        class="text-ui-text-muted hover:bg-ui-text/10 hover:text-ui-text mx-auto flex size-10 items-center justify-center rounded-lg transition-colors"
        :aria-label="t('common.search')"
        :title="hint(t('common.search'), 'search')"
        @click="open_search_and_close_nav"
      >
        <Icon name="lucide:search" class="text-lg" />
      </button>

      <div v-else class="group relative flex items-center">
        <span class="sr-only">{{ t("common.search") }}</span>
        <Icon name="lucide:search" class="text-ui-text-muted pointer-events-none absolute left-3" />
        <button
          ref="search_input"
          class="control-field text-ui-text-muted flex !h-9 w-full cursor-pointer items-center pl-9 text-left"
          @click="open_search_and_close_nav"
        >
          {{ t("common.search") }}
          <AppShortcut name="search" class="ml-auto" />
        </button>
      </div>
    </div>

    <nav class="shrink-0 space-y-0.5 px-3" :aria-label="t('nav.label')">
      <NuxtLink
        v-for="item in nav_items"
        :key="item.icon"
        :to="item.to"
        :aria-current="item.active ? 'page' : undefined"
        :title="
          collapsed ? (item.shortcut ? hint(item.label, item.shortcut) : item.label) : undefined
        "
        class="group/nav flex items-center gap-3 rounded-lg py-2 text-sm transition-colors"
        :class="[
          collapsed ? 'mx-auto size-10 justify-center px-0' : 'px-3',
          item.active
            ? 'text-ui-text [&_svg]:text-alt bg-ui-text/10 font-medium'
            : 'text-ui-text-muted hover:text-ui-text hover:bg-ui-text/[0.06]',
        ]"
      >
        <Icon :name="item.icon" class="shrink-0 text-lg" />
        <template v-if="!collapsed">
          <span>{{ item.label }}</span>
          <AppShortcut
            v-if="item.shortcut"
            :name="item.shortcut"
            class="ml-auto opacity-0 transition-opacity group-hover/nav:opacity-100 group-focus-visible/nav:opacity-100"
          />
        </template>
      </NuxtLink>
    </nav>

    <div class="border-ui-text/10 mx-5 my-3 shrink-0 border-t" />

    <SubscriptionsSidebar v-if="!collapsed" class="min-h-0 flex-1" />

    <ul v-else class="min-h-0 flex-1 [scrollbar-width:none] space-y-1.5 overflow-y-auto px-3">
      <li v-for="sub in rail_subscriptions" :key="sub.id">
        <NuxtLink
          :to="`/subscriptions/${sub.slug}`"
          :title="sub.name"
          class="hover:bg-ui-text/10 relative mx-auto block size-10 rounded-full p-1 transition-colors"
          :class="{ 'bg-ui-text/10': route.path === `/subscriptions/${sub.slug}` }"
        >
          <img
            class="size-8 rounded-full object-cover"
            loading="lazy"
            width="32"
            height="32"
            :src="sub.channel.logo"
            :alt="sub.name"
          />
          <span
            v-if="has_new_video(sub)"
            class="bg-alt absolute top-0.5 right-0.5 size-2.5 rounded-full ring-2 ring-[var(--frame)]"
          />
        </NuxtLink>
      </li>
    </ul>

    <div class="border-ui-text/10 shrink-0 space-y-0.5 border-t p-3">
      <UserDropdown :compact="collapsed" />
    </div>
  </aside>
</template>
