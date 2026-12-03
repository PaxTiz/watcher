import type { NuxtApp } from "#app";

type PageNavigationItem = {
  label: string;
  icon?: string;
  to?: string;
};

const states = new WeakMap<NuxtApp, Ref<Array<PageNavigationItem>>>();

export const usePageNavigation = () => {
  const nuxt_app = useNuxtApp();

  let items = states.get(nuxt_app);
  if (!items) {
    items = ref([]);
    states.set(nuxt_app, items);
  }

  const set_breadcrumb = (new_items: MaybeRefOrGetter<Array<PageNavigationItem | undefined>>) => {
    items.value = toValue(new_items).filter((item) => item !== undefined);
  };

  return Object.assign(set_breadcrumb, { items });
};
