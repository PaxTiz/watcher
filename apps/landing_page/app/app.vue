<script lang="ts" setup>
const { t } = useI18n();

const locale_head = useLocaleHead();
useHead(() => ({
  link: locale_head.value.link?.filter((link) => link.rel === "alternate"),
}));
</script>

<template>
  <a href="#main-content" class="skip-link">{{ t("a11y.skip_to_content") }}</a>

  <PageSheet>
    <template #header>
      <Navbar />
    </template>

    <NuxtPage />
    <Footer />
  </PageSheet>
</template>
