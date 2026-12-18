export const ROLES = ["manager", "employee"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  manager: "Manager",
  employee: "Employee",
};

/** Returns the role if the value is a known role, otherwise null. */
export function parseRole(value: unknown): Role | null {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value) ? (value as Role) : null;
}

/** Where each role lands after signing in. */
export const ROLE_HOME: Record<Role, string> = {
  manager: "/manager",
  employee: "/employee",
};
