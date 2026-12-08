<script lang="ts" setup>
const model = defineModel<string>({ required: true });

defineProps<{ placeholder: string }>();
</script>

<template>
  <div class="relative w-full max-w-xs">
    <Icon
      name="lucide:search"
      class="text-ui-text-muted pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
    />
    <input
      v-model="model"
      type="search"
      class="control-field !h-9 w-full pl-9"
      :placeholder="placeholder"
      :aria-label="placeholder"
    />
  </div>
</template>
