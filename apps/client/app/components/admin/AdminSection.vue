<script lang="ts" setup>
defineProps<{ title: string; description?: string }>();
</script>

<template>
  <section class="space-y-3">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-ui-text font-medium">{{ title }}</h2>
        <p v-if="description" class="text-ui-text-muted mt-0.5 text-sm">{{ description }}</p>
      </div>
      <slot name="actions" />
    </div>

    <div class="bg-ui-bg overflow-hidden rounded-2xl shadow-[0_0_0_1px_var(--ui-border)]">
      <slot />
    </div>
  </section>
</template>
