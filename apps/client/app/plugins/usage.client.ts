import type { RouteLocationNormalizedLoaded } from "vue-router";

import type { UsageValidators } from "#shared/validators/usage";

type TrackedPage = UsageValidators["pageview"]["body"]["page"];

const PAGES: Partial<Record<string, TrackedPage>> = {
  index: "home",
  videos: "videos",
  "videos-id": "video",
  "subscriptions-slug": "channel",
  settings: "settings",
};

const tracked_page = (route: RouteLocationNormalizedLoaded) =>
  typeof route.name === "string" ? PAGES[route.name] : undefined;

export default defineNuxtPlugin((nuxtApp) => {
  const { loggedIn } = useUserSession();
  const route = useRoute();

  nuxtApp.hook("page:finish", () => {
    const page = tracked_page(route);
    if (!page || !loggedIn.value) {
      return;
    }

    $fetch("/api/usage/pageview", { method: "POST", body: { page } }).catch(() => {});
  });
});
