<script lang="ts" setup>
import type { Integration } from "~/composables/useIntegrations";

const { t } = useI18n();
const {
  is_linked: is_integration_linked,
  is_expired: is_integration_expired,
  on_link,
  on_disconnect,
} = useIntegrations();

const { integration } = defineProps<{ integration: Integration }>();

const is_linked = computed(() => is_integration_linked(integration.id));

const is_expired = computed(() => is_integration_expired(integration.id));

const status = computed(() => {
  if (is_expired.value) {
    return t("integrations.expired");
  }

  return t(is_linked.value ? "integrations.linked" : "integrations.unlinked");
});
</script>

<template>
  <SettingsRow :title="integration.name">
    <template #icon>
      <span
        class="flex size-10 shrink-0 items-center justify-center rounded-xl"
        :class="[integration.bgColor, integration.color]"
      >
        <Icon :name="integration.icon" class="text-lg" />
      </span>
    </template>

    <template #description>
      <span class="inline-flex items-center gap-1.5">
        <span
          class="size-1.5 rounded-full"
          :class="is_expired ? 'bg-amber-500' : is_linked ? 'bg-green-500' : 'bg-ui-text-muted/50'"
        />
        {{ status }}
      </span>
    </template>

    <div v-if="is_expired" class="flex items-center gap-1">
      <WatcherButton
        :label="t('integrations.disconnect.action')"
        size="sm"
        color="ghost"
        @click="on_disconnect(integration)"
      />
      <WatcherButton
        :label="t('integrations.reconnect')"
        size="sm"
        color="solid"
        @click="on_link(integration)"
      />
    </div>
    <WatcherButton
      v-else-if="is_linked"
      :label="t('integrations.disconnect.action')"
      size="sm"
      color="ghost"
      @click="on_disconnect(integration)"
    />
    <WatcherButton
      v-else
      :label="t('integrations.link')"
      size="sm"
      color="solid"
      @click="on_link(integration)"
    />
  </SettingsRow>
</template>
