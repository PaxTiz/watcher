import {
  type AdminUserListItemResource,
  type AdminUserResource,
  ForbiddenError,
  NotFoundError,
  type Paginated,
  type UserRole,
} from "@watcher/common";
import {
  adminActions,
  adminUsers,
  passkeys,
  type repositoryTypes,
  sessions,
  userSyncs,
} from "@watcher/database";

import type { User } from "#auth-utils";
import { AbstractService, useLogger } from "#framework";
import { services } from "#framework/server";

type Filters = Omit<repositoryTypes.adminUsers.FindAllInput, "page" | "per_page">;

const ACTIONS_LIMIT = 50;

const iso = (date: Date | string | null) => (date ? new Date(date).toISOString() : null);

const to_list_item = (row: repositoryTypes.adminUsers.AdminUserRow): AdminUserListItemResource => ({
  id: row.id,
  name: row.name,
  role: row.role,
  is_onboarded: row.is_onboarded,
  created_at: row.created_at,
  last_login_at: row.last_login_at,
  last_seen_at: row.last_seen_at,
  integrations: {
    google: row.google_id ? { id: row.google_id, expired: !!row.google_invalid_at } : null,
    twitch: row.twitch_id ? { id: row.twitch_id, expired: !!row.twitch_invalid_at } : null,
  },
  subscriptions_count: row.subscriptions_count,
});

export default class AdminUsersService extends AbstractService {
  async list(
    filters: Filters,
    page: number,
    per_page: number,
  ): Promise<Paginated<AdminUserListItemResource>> {
    const { items, total } = await adminUsers.find_all({ ...filters, page, per_page });

    return { items: items.map(to_list_item), total, has_more: page * per_page < total };
  }

  async find(id: string): Promise<AdminUserResource> {
    const row = await adminUsers.find_one({ id });
    if (!row) {
      throw new NotFoundError({ message: "user_not_found" });
    }

    const [credentials, user_passkeys, user_sessions, sync, usage, actions] = await Promise.all([
      adminUsers.find_credentials({ user_id: id }),
      passkeys.find_all_by_user({ user_id: id }),
      sessions.find_all_active_by_user({ user_id: id }),
      userSyncs.find({ user_id: id }),
      adminUsers.count_usage({ user_id: id }),
      adminActions.find_all_for_user({ target_user_id: id, limit: ACTIONS_LIMIT }),
    ]);

    return {
      ...to_list_item(row),
      credentials: credentials.map((credential) => ({
        service: credential.service,
        service_id: credential.service_id,
        invalid_at: iso(credential.invalid_at),
        next_sync_at: credential.next_sync_at,
        refresh_token_expires_at: iso(credential.refresh_token_expires_at),
      })),
      passkeys: user_passkeys,
      sessions: user_sessions,
      sync: sync ? { user_id: id, name: row.name, ...sync } : null,
      usage,
      actions: actions.map((action) => ({
        id: action.id,
        action: action.action,
        payload: action.payload,
        created_at: action.created_at,
        admin: action.admin_id ? { id: action.admin_id, name: action.admin_name } : null,
      })),
    };
  }

  async revoke_sessions(admin: User, id: string) {
    const target = await this.find_target(admin, id);

    await sessions.remove_all_by_user({ user_id: id });
    await services.sessions.forget_user(id);
    await this.log(admin, "revoke_sessions", target.id, {});
  }

  async change_role(admin: User, id: string, role: UserRole) {
    const target = await this.find_target(admin, id);
    if (target.role === role) {
      return;
    }

    await adminUsers.update_role({ id, role });
    await services.sessions.forget_user(id);
    await this.log(admin, "change_role", target.id, { from: target.role, to: role });
  }

  async delete(admin: User, id: string) {
    const target = await this.find_target(admin, id);

    await this.log(admin, "delete_user", target.id, { name: target.name });
    await services.users.delete(id);
  }

  private async find_target(admin: User, id: string) {
    if (admin.id === id) {
      useLogger("services.admin.users").warn(
        { target_user_id: id },
        "Admin action on self refused",
      );
      throw new ForbiddenError({ message: "admin_cannot_target_self" });
    }

    const target = await adminUsers.find_one({ id });
    if (!target) {
      throw new NotFoundError({ message: "user_not_found" });
    }

    return target;
  }

  private async log(
    admin: User,
    action: repositoryTypes.adminActions.CreateData["action"],
    target_user_id: string,
    payload: Record<string, unknown>,
  ) {
    await adminActions.create({ data: { admin_id: admin.id, action, target_user_id, payload } });

    useLogger("services.admin.users").info(
      { action, target_user_id, ...payload },
      "Admin action performed",
    );
  }
}
