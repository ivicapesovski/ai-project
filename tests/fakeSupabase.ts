import { vi } from "vitest";

type Listener = (event: string, session: { user: { id: string; email: string } } | null) => void;
type ProfileRow = { id: string; email: string; full_name: string | null; role: string } | null;
type ProfileResult = { data: ProfileRow; error: { message: string } | null };

/** A small stand-in for the Supabase client, controlled from tests. */
export function createFakeSupabase() {
  const listeners = new Set<Listener>();
  let session: { user: { id: string; email: string } } | null = null;
  let profileResult: Promise<ProfileResult> = Promise.resolve({ data: null, error: null });

  const emit = (event: string) => listeners.forEach(listener => listener(event, session));

  const client = {
    auth: {
      onAuthStateChange: vi.fn((listener: Listener) => {
        listeners.add(listener);
        queueMicrotask(() => listener("INITIAL_SESSION", session));
        return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } };
      }),
      signInWithPassword: vi.fn(async () => ({ data: {}, error: null as null | { code?: string; message: string } })),
      signUp: vi.fn(async () => ({ data: { session: null }, error: null })),
      signOut: vi.fn(async () => {
        session = null;
        emit("SIGNED_OUT");
        return { error: null };
      }),
    },
    from: vi.fn(() => ({
      select: () => ({ eq: () => ({ maybeSingle: () => profileResult }) }),
    })),
  };

  return {
    client,
    /** Start the test signed in as a user with the given role (or a raw profile row). */
    signedInAs(role: string | null, overrides: Partial<NonNullable<ProfileRow>> = {}) {
      session = { user: { id: "user-1", email: "user@example.com" } };
      profileResult = Promise.resolve({
        data: role === null ? null : { id: "user-1", email: "user@example.com", full_name: "Test User", role, ...overrides },
        error: null,
      });
    },
    signedOut() {
      session = null;
    },
    /** Make the role request hang forever, to observe the loading state. */
    profileNeverLoads() {
      profileResult = new Promise(() => {});
    },
    emit,
  };
}
