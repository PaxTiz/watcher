<script lang="ts" setup>
import type { AdminActionResource, UserRole } from "@watcher/common";
import { toast } from "vue-sonner";

import { useAdminUser } from "~/composables/admin/useAdminUsers";

definePageMeta({ layout: "admin", middleware: "admin" });

const { t } = useI18n();
const { dates } = useFormatter();
const route = useRoute();
const { user: current_user } = useUserSession();
const { confirm_identity } = useReauthentication();

const id = computed(() => route.params.id as string);
const { data: user, refresh } = await useAdminUser(id);

useMeta({ title: () => user.value?.name ?? t("admin.nav.users") });

const is_self = computed(() => user.value?.id === current_user.value?.id);
const pending = ref(false);

const PROVIDER_LABELS: Record<string, string> = {
  google: "YouTube",
  twitch: "Twitch",
  passkey: "Passkey",
};

const run_action = async (
  confirm: { title: string; description: string; label: string; danger?: boolean },
  request: () => Promise<{ error?: { message?: string } }>,
  success: string,
) => {
  const ok = await useWatcherConfirm({
    danger: confirm.danger,
    title: confirm.title,
    description: confirm.description,
    confirmLabel: confirm.label,
  });
  if (!ok || !(await confirm_identity())) {
    return false;
  }

  pending.value = true;
  const { error } = await request();
  pending.value = false;

  if (error) {
    toast.error(
      error.message === "admin_cannot_target_self"
        ? t("admin.users.errors.self")
        : t("admin.users.errors.generic"),
    );
    return false;
  }

  toast.success(success);
  return true;
};

const change_role = async (role: UserRole) => {
  const done = await run_action(
    {
      title: t(`admin.users.actions.${role === "admin" ? "promote" : "demote"}.title`),
      description: t(`admin.users.actions.${role === "admin" ? "promote" : "demote"}.confirm`, {
        name: user.value!.name,
      }),
      label: t("common.confirm"),
    },
    () => callApi(`/api/admin/users/${id.value}/role`, { method: "PATCH", body: { role } }),
    t("admin.users.actions.role_changed"),
  );
  if (done) {
    await refresh();
  }
};

const revoke_sessions = async () => {
  const done = await run_action(
    {
      title: t("admin.users.actions.revoke_sessions.title"),
      description: t("admin.users.actions.revoke_sessions.confirm", { name: user.value!.name }),
      label: t("admin.users.actions.revoke_sessions.label"),
      danger: true,
    },
    () => callApi(`/api/admin/users/${id.value}/sessions`, { method: "DELETE" }),
    t("admin.users.actions.revoke_sessions.success"),
  );
  if (done) {
    await refresh();
  }
};

const delete_user = async () => {
  const done = await run_action(
    {
      title: t("admin.users.actions.delete.title"),
      description: t("admin.users.actions.delete.confirm", { name: user.value!.name }),
      label: t("common.delete"),
      danger: true,
    },
    () => callApi(`/api/admin/users/${id.value}`, { method: "DELETE" }),
    t("admin.users.actions.delete.success"),
  );
  if (done) {
    await navigateTo("/admin/users");
  }
};

const usage_stats = computed(() => {
  const usage = user.value?.usage;
  if (!usage) {
    return [];
  }
  return (
    [
      "subscriptions",
      "favorites",
      "hidden_channels",
      "hidden_videos",
      "started_videos",
      "watched_videos",
    ] as const
  ).map((key) => ({ label: t(`admin.users.usage.${key}`), value: String(usage[key]) }));
});

const describe_action = (action: AdminActionResource) => {
  if (action.action === "change_role") {
    return t("admin.users.journal.change_role", {
      from: t(`admin.users.roles.${action.payload.from as UserRole}`),
      to: t(`admin.users.roles.${action.payload.to as UserRole}`),
    });
  }
  return t(`admin.users.journal.${action.action}`);
};
</script>

<template>
  <div v-if="user" class="space-y-10 pb-8">
    <div class="space-y-4">
      <NuxtLink
        to="/admin/users"
        class="text-ui-text-muted hover:text-ui-text inline-flex items-center gap-1.5 text-sm"
      >
        <Icon name="lucide:arrow-left" />
        {{ t("admin.nav.users") }}
      </NuxtLink>

      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 class="page-title flex items-center gap-3">
            {{ user.name }}
            <span
              v-if="user.role === 'admin'"
              class="bg-alt/15 text-alt rounded px-1.5 py-0.5 font-sans text-xs font-medium"
            >
              {{ t("admin.users.roles.admin") }}
            </span>
          </h1>
          <p class="text-ui-text-muted mt-1 text-sm">
            {{
              t("admin.users.summary", {
                created: dates.format(user.created_at),
                login: dates.ago(user.last_login_at),
                seen: user.last_seen_at ? dates.ago(user.last_seen_at) : "—",
              })
            }}
          </p>
          <p class="text-ui-text-muted mt-0.5 font-mono text-xs">{{ user.id }}</p>
        </div>

        <div class="flex flex-wrap gap-2">
          <WatcherButton
            v-if="user.role === 'user'"
            :label="t('admin.users.actions.promote.label')"
            icon="lucide:shield"
            size="sm"
            :disabled="is_self || pending"
            @click="change_role('admin')"
          />
          <WatcherButton
            v-else
            :label="t('admin.users.actions.demote.label')"
            icon="lucide:shield-off"
            size="sm"
            :disabled="is_self || pending"
            @click="change_role('user')"
          />
          <WatcherButton
            :label="t('admin.users.actions.revoke_sessions.label')"
            icon="lucide:log-out"
            size="sm"
            :disabled="is_self || pending || !user.sessions.length"
            @click="revoke_sessions"
          />
          <WatcherButton
            :label="t('admin.users.actions.delete.label')"
            icon="lucide:trash-2"
            size="sm"
            color="danger"
            :disabled="is_self || pending"
            @click="delete_user"
          />
        </div>
      </div>

      <p v-if="is_self" class="text-ui-text-muted text-xs">{{ t("admin.users.errors.self") }}</p>
    </div>

    <AdminSection :title="t('admin.users.sections.usage')">
      <dl class="divide-ui-border grid grid-cols-2 divide-x divide-y sm:grid-cols-3 lg:grid-cols-6">
        <AdminStat v-for="stat in usage_stats" :key="stat.label" v-bind="stat" />
      </dl>
    </AdminSection>

    <div class="grid gap-10 xl:grid-cols-2">
      <AdminSection :title="t('admin.users.sections.integrations')">
        <ul class="divide-ui-border divide-y text-sm">
          <li
            v-for="credential in user.credentials"
            :key="credential.service"
            class="space-y-1 p-4"
          >
            <div class="flex items-center justify-between gap-3">
              <span class="text-ui-text font-medium">{{
                PROVIDER_LABELS[credential.service]
              }}</span>
              <span
                v-if="credential.invalid_at"
                class="text-ui-text flex items-center gap-1.5 text-xs"
              >
                <Icon name="lucide:triangle-alert" class="text-[#dc3c3d]" />
                {{
                  t("admin.users.credentials.invalid", { date: dates.ago(credential.invalid_at) })
                }}
              </span>
              <span v-else class="text-ui-text flex items-center gap-1.5 text-xs">
                <Icon name="lucide:circle-check" class="text-[#0aac23]" />
                {{ t("admin.users.credentials.valid") }}
              </span>
            </div>
            <p class="text-ui-text-muted font-mono text-xs">{{ credential.service_id }}</p>
            <p class="text-ui-text-muted text-xs">
              {{
                t("admin.users.credentials.next_sync", {
                  date: credential.next_sync_at ? dates.ago(credential.next_sync_at) : "—",
                })
              }}
              <template v-if="credential.refresh_token_expires_at">
                ·
                {{
                  t("admin.users.credentials.refresh_expires", {
                    date: dates.ago(credential.refresh_token_expires_at),
                  })
                }}
              </template>
            </p>
          </li>
          <li v-if="!user.credentials.length" class="text-ui-text-muted p-4">
            {{ t("admin.users.no_integration") }}
          </li>
        </ul>
      </AdminSection>

      <AdminSection :title="t('admin.users.sections.sync')">
        <div class="p-4 text-sm">
          <template v-if="user.sync">
            <p v-if="!user.sync.finished_at" class="text-ui-text flex items-center gap-1.5">
              <Icon name="lucide:loader-circle" class="animate-spin" />
              {{ t("admin.sync.user_syncs.running") }}
            </p>
            <p v-else-if="user.sync.error" class="text-ui-text flex items-center gap-1.5">
              <Icon name="lucide:circle-x" class="shrink-0 text-[#dc3c3d]" />
              <span class="font-mono text-xs">{{ user.sync.error }}</span>
            </p>
            <p v-else class="text-ui-text flex items-center gap-1.5">
              <Icon name="lucide:circle-check" class="text-[#0aac23]" />
              {{ t("admin.sync.user_syncs.succeeded") }}
            </p>
            <p class="text-ui-text-muted mt-1 text-xs">
              {{ t("admin.users.sync_started", { date: dates.ago(user.sync.started_at) }) }}
            </p>
          </template>
          <p v-else class="text-ui-text-muted">{{ t("admin.sync.user_syncs.empty") }}</p>
        </div>
      </AdminSection>
    </div>

    <div class="grid gap-10 xl:grid-cols-2">
      <AdminSection :title="t('admin.users.sections.sessions', { count: user.sessions.length })">
        <ul class="divide-ui-border divide-y text-sm">
          <li v-for="session in user.sessions" :key="session.id" class="space-y-0.5 p-4">
            <p class="text-ui-text">
              {{ PROVIDER_LABELS[session.login_with] }}
              <span class="text-ui-text-muted text-xs">
                · {{ t("admin.users.last_seen", { date: dates.ago(session.last_seen_at) }) }}
              </span>
            </p>
            <p class="text-ui-text-muted truncate text-xs" :title="session.user_agent ?? undefined">
              {{ session.user_agent ?? "—" }}
            </p>
          </li>
          <li v-if="!user.sessions.length" class="text-ui-text-muted p-4">
            {{ t("admin.users.no_session") }}
          </li>
        </ul>
      </AdminSection>

      <AdminSection :title="t('admin.users.sections.passkeys', { count: user.passkeys.length })">
        <ul class="divide-ui-border divide-y text-sm">
          <li v-for="passkey in user.passkeys" :key="passkey.id" class="space-y-0.5 p-4">
            <p class="text-ui-text">{{ passkey.name }}</p>
            <p class="text-ui-text-muted text-xs">
              {{ t("admin.users.passkey_created", { date: dates.format(passkey.created_at) }) }}
              <template v-if="passkey.last_used_at">
                · {{ t("admin.users.last_seen", { date: dates.ago(passkey.last_used_at) }) }}
              </template>
            </p>
          </li>
          <li v-if="!user.passkeys.length" class="text-ui-text-muted p-4">
            {{ t("admin.users.no_passkey") }}
          </li>
        </ul>
      </AdminSection>
    </div>

    <AdminSection
      :title="t('admin.users.sections.journal')"
      :description="t('admin.users.journal.description')"
    >
      <ul class="divide-ui-border divide-y text-sm">
        <li
          v-for="action in user.actions"
          :key="action.id"
          class="flex flex-wrap items-baseline justify-between gap-2 p-4"
        >
          <span class="text-ui-text">{{ describe_action(action) }}</span>
          <span class="text-ui-text-muted text-xs">
            {{
              t("admin.users.journal.by", {
                name: action.admin?.name ?? t("admin.users.journal.deleted_admin"),
                date: dates.ago(action.created_at),
              })
            }}
          </span>
        </li>
        <li v-if="!user.actions.length" class="text-ui-text-muted p-4">
          {{ t("admin.users.journal.empty") }}
        </li>
      </ul>
    </AdminSection>
  </div>
</template>
