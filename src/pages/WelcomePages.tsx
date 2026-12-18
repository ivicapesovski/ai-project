import { useAuth } from "@/auth/AuthProvider";

function Welcome({ heading, text }: { heading: string; text: string }) {
  const { profile } = useAuth();
  const name = profile?.fullName || profile?.email;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{heading}</p>
      <h1 className="mt-1 text-2xl font-semibold">Welcome, {name}!</h1>
      <p className="mt-3 text-slate-600">{text}</p>
    </section>
  );
}

export function ManagerHome() {
  return <Welcome heading="Manager area" text="You are signed in as the manager. Manager tools will appear here." />;
}

export function EmployeeHome() {
  return <Welcome heading="Employee area" text="You are signed in. Your employee tools will appear here." />;
}
