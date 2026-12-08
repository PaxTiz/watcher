<script lang="ts" setup>
export type AdminStatStatus = "good" | "critical";

defineProps<{ label: string; value: string; hint?: string; status?: AdminStatStatus }>();
</script>

<template>
  <div class="min-w-0 p-4">
    <dt class="text-ui-text-muted truncate text-xs">{{ label }}</dt>
    <dd class="mt-1 flex items-center gap-1.5">
      <Icon
        v-if="status === 'critical'"
        name="lucide:triangle-alert"
        class="shrink-0 text-[#dc3c3d]"
      />
      <span class="text-ui-text text-xl font-medium tabular-nums">{{ value }}</span>
    </dd>
    <p v-if="hint" class="text-ui-text-muted mt-0.5 truncate text-xs tabular-nums">{{ hint }}</p>
  </div>
</template>
