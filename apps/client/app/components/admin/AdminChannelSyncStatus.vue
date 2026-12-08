<script lang="ts" setup>
import type { AdminChannelResource } from "@watcher/common";

defineProps<{ sync: AdminChannelResource["sync"] }>();

const { t } = useI18n();
</script>

<template>
  <span v-if="sync.failures > 0" class="text-ui-text flex items-center gap-1.5 whitespace-nowrap">
    <Icon name="lucide:triangle-alert" class="shrink-0 text-[#dc3c3d]" />
    {{ t("admin.channels.status.failing", sync.failures) }}
  </span>
  <span
    v-else-if="!sync.next_check_at"
    class="text-ui-text-muted flex items-center gap-1.5 whitespace-nowrap"
  >
    <Icon name="lucide:circle-pause" class="shrink-0" />
    {{ t("admin.channels.status.paused") }}
  </span>
  <span v-else class="text-ui-text flex items-center gap-1.5 whitespace-nowrap">
    <Icon name="lucide:circle-check" class="shrink-0 text-[#0aac23]" />
    {{ t("admin.channels.status.ok") }}
  </span>
</template>
