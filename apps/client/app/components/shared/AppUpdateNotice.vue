<script lang="ts" setup>
import { toast } from "vue-sonner";

const { t } = useI18n();
const { onCurrentChunksOutdated, onAppOutdated } = useSkewProtection();

const notify = () => {
  toast.info(t("app_update.available"), {
    id: "app-update",
    duration: Infinity,
    action: {
      label: t("app_update.reload"),
      onClick: () => reloadNuxtApp({ force: true, persistState: true }),
    },
  });
};

onCurrentChunksOutdated(notify);
onAppOutdated(notify);
</script>

<template></template>
