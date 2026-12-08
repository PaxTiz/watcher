<script lang="ts" setup>
import { toast } from "vue-sonner";

const { t } = useI18n();

const { user, clear } = useUserSession();
const { integrations } = useIntegrations();
const { confirm_identity } = useReauthentication();

const logout = async () => {
  await clear();
  await navigateTo("/auth/login");
};

const delete_account = async () => {
  const ok = await useWatcherConfirm({
    danger: true,
    title: t("settings.delete_account.title"),
    description: t("settings.delete_account.confirm"),
    confirmLabel: t("common.delete"),
  });

  if (!ok || !(await confirm_identity())) {
    return;
  }

  const { error } = await callApi("/api/auth/delete", { method: "DELETE" });
  if (error) {
    toast.error(t("settings.delete_account.failed"));
    return;
  }

  await clear();
  await navigateTo("/auth/login");
  toast.success(t("settings.delete_account.success"));
};
</script>

<template>
  <div class="space-y-10">
    <SettingsSection
      :title="t('settings.linked_accounts.title')"
      :description="t('settings.linked_accounts.description')"
    >
      <SettingsIntegrationCard
        v-for="integration in integrations"
        :key="integration.id"
        :integration="integration"
      />
    </SettingsSection>

    <SettingsSection :title="t('settings.danger')" danger>
      <SettingsRow :title="user?.name ?? t('settings.heading')">
        <WatcherButton
          :label="t('account.logout')"
          icon="lucide:log-out"
          size="sm"
          @click="logout"
        />
      </SettingsRow>

      <SettingsRow
        :title="t('settings.delete_account.title')"
        :description="t('settings.delete_account.description')"
      >
        <WatcherButton
          :label="t('common.delete')"
          size="sm"
          color="danger"
          @click="delete_account"
        />
      </SettingsRow>
    </SettingsSection>
  </div>
</template>
