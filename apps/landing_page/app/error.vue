<script lang="ts" setup>
defineProps<{
  error?: { status?: number; statusText?: string; message?: string };
}>();

const { t } = useI18n();
</script>

<template>
  <a href="#main-content" class="skip-link">{{ t("a11y.skip_to_content") }}</a>

  <PageSheet>
    <template #header>
      <Navbar />
    </template>

    <ErrorSection :status="error?.status ?? 404" />
    <Footer />
  </PageSheet>
</template>
