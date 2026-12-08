<script lang="ts" setup>
import type { AdminUserListItemResource } from "@watcher/common";

defineProps<{ integrations: AdminUserListItemResource["integrations"] }>();

const { t } = useI18n();

const PROVIDERS = [
  { id: "google", label: "YouTube", icon: "fa7-brands:youtube", color: "text-red-500" },
  { id: "twitch", label: "Twitch", icon: "fa7-brands:twitch", color: "text-purple-500" },
] as const;
</script>

<template>
  <span class="flex items-center gap-2">
    <template v-for="provider in PROVIDERS" :key="provider.id">
      <span
        v-if="integrations[provider.id]"
        class="flex items-center gap-1"
        :title="
          integrations[provider.id]!.expired
            ? t('admin.users.integration_expired', { provider: provider.label })
            : provider.label
        "
      >
        <Icon :name="provider.icon" :class="provider.color" />
        <Icon
          v-if="integrations[provider.id]!.expired"
          name="lucide:triangle-alert"
          class="text-xs text-[#dc3c3d]"
        />
        <span class="sr-only">{{ provider.label }}</span>
      </span>
    </template>
    <span v-if="!integrations.google && !integrations.twitch" class="text-ui-text-muted text-xs">
      {{ t("admin.users.no_integration") }}
    </span>
  </span>
</template>
