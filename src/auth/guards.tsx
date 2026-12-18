import { Link, Navigate, Outlet, useLocation } from "react-router";
import { Button, LoadingScreen, StatusScreen } from "@/components/StatusScreen";
import { useAuth } from "./AuthProvider";
import { ROLE_HOME, type Role } from "./roles";

/** Only signed-in users with a valid role get past this route. */
export function RequireAuth() {
  const { status, error, signOut, reloadProfile } = useAuth();
  const location = useLocation();

  if (status === "loading") return <LoadingScreen />;

  if (status === "signed-out") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (status === "no-role") {
    return (
      <StatusScreen title="Access not configured">
        <p>Your account exists, but it has no role assigned yet. Please contact your manager.</p>
        <Button onClick={() => void signOut()}>Sign out</Button>
      </StatusScreen>
    );
  }

  if (status === "error") {
    return (
      <StatusScreen title="Couldn't load your account">
        <p>{error}</p>
        <div className="flex justify-center gap-2">
          <Button onClick={reloadProfile}>Try again</Button>
          <Button variant="ghost" onClick={() => void signOut()}>Sign out</Button>
        </div>
      </StatusScreen>
    );
  }

  return <Outlet />;
}

/** Shows the route only to the given roles; everyone else sees an unauthorized screen. */
export function RequireRole({ allow }: { allow: Role[] }) {
  const { role } = useAuth();
  if (role && allow.includes(role)) return <Outlet />;
  return <Unauthorized />;
}

export function Unauthorized() {
  const { role } = useAuth();
  return (
    <section className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <h1 className="text-xl font-semibold">Not authorized</h1>
      <p className="mt-2 text-sm text-slate-600">You don't have permission to view this page.</p>
      <Link to={role ? ROLE_HOME[role] : "/"} className="mt-6 inline-block text-sm font-medium text-slate-900 underline">
        Go to your home page
      </Link>
    </section>
  );
}

/** Sends a signed-in user to the start page for their role. */
export function RoleHomeRedirect() {
  const { role } = useAuth();
  return <Navigate to={role ? ROLE_HOME[role] : "/login"} replace />;
}
