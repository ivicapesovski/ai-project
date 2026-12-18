import type { ReactNode } from "react";

/** Full-page centered message, used for loading, no-access and error states. */
export function StatusScreen({ title, children, busy = false }: { title: string; children?: ReactNode; busy?: boolean }) {
  return (
    <main className="grid min-h-svh place-items-center bg-slate-50 p-6 text-slate-900" aria-busy={busy}>
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        {busy && (
          <div
            className="mx-auto mb-4 size-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900"
            aria-hidden="true"
          />
        )}
        <h1 className="text-lg font-semibold">{title}</h1>
        {children && <div className="mt-3 space-y-4 text-sm text-slate-600">{children}</div>}
      </div>
    </main>
  );
}

export function LoadingScreen() {
  return (
    <div role="status">
      <StatusScreen title="Loading…" busy />
    </div>
  );
}

export function Button({ children, onClick, variant = "primary" }: { children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost" }) {
  const styles =
    variant === "primary"
      ? "bg-slate-900 text-white hover:bg-slate-700"
      : "border border-slate-300 text-slate-700 hover:bg-slate-100";
  return (
    <button type="button" onClick={onClick} className={`rounded-lg px-4 py-2 text-sm font-medium transition ${styles}`}>
      {children}
    </button>
  );
}
