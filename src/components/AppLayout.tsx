import { NavLink, Outlet } from "react-router";
import { useAuth } from "@/auth/AuthProvider";
import { ROLE_LABELS, type Role } from "@/auth/roles";
import { cn } from "@/lib/utils";

type NavItem = { to: string; label: string; roles: Role[] };

/** Navigation items, each listing the roles that may see it. */
export const NAV_ITEMS: NavItem[] = [
  { to: "/manager", label: "Manager area", roles: ["manager"] },
  { to: "/employee", label: "Employee area", roles: ["manager", "employee"] },
];

export function AppLayout() {
  const { profile, signOut } = useAuth();
  if (!profile) return null;
  const items = NAV_ITEMS.filter(item => item.roles.includes(profile.role));

  return (
    <div className="min-h-svh bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-6 py-3">
          <span className="font-semibold">Workspace</span>
          <nav aria-label="Main" className="flex gap-1">
            {items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn("rounded-md px-3 py-1.5 text-sm", isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-slate-600 sm:inline">{profile.email}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {ROLE_LABELS[profile.role]}
            </span>
            <button
              type="button"
              onClick={() => void signOut()}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
}
