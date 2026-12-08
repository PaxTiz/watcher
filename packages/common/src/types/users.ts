export const USER_ROLES = ["user", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ADMIN_ACTIONS = ["revoke_sessions", "change_role", "delete_user"] as const;

export type AdminAction = (typeof ADMIN_ACTIONS)[number];
