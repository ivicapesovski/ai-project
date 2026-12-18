import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { friendlyAuthError } from "./errors";
import { parseRole, type Role } from "./roles";
import { isAllowedSignupEmail, SIGNUP_DOMAIN_MESSAGE } from "./signupPolicy";

/**
 * loading    – session or role not known yet
 * signed-out – no session
 * ready      – signed in with a valid role
 * no-role    – signed in, but no profile or an unknown role
 * error      – signed in, but the role could not be loaded (e.g. network)
 */
export type AuthStatus = "loading" | "signed-out" | "ready" | "no-role" | "error";

export interface Profile {
  id: string;
  email: string;
  fullName: string | null;
  role: Role;
}

export interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  profile: Profile | null;
  role: Role | null;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  /** Resolves to true when the user must confirm their email before signing in. */
  signUp: (fullName: string, email: string, password: string) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  reloadProfile: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

type ProfileState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "loaded"; profile: Profile }
  | { kind: "missing" }
  | { kind: "error"; message: string };

export function AuthProvider({ children }: { children: ReactNode }) {
  // undefined = we don't know yet whether there is a session.
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [profileState, setProfileState] = useState<ProfileState>({ kind: "idle" });
  const [reloadKey, setReloadKey] = useState(0);

  // Session tracking. Supabase emits INITIAL_SESSION on subscribe, then
  // SIGNED_IN / SIGNED_OUT / TOKEN_REFRESHED, including from other tabs.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = user?.id;

  // Load the role whenever the signed-in user changes.
  useEffect(() => {
    if (!userId) {
      setProfileState({ kind: "idle" });
      return;
    }
    let cancelled = false;
    setProfileState({ kind: "loading" });

    supabase
      .from("profiles")
      .select("id, email, full_name, role")
      .eq("id", userId)
      .maybeSingle()
      .then(
        ({ data, error }) => {
          if (cancelled) return;
          if (error) {
            setProfileState({ kind: "error", message: friendlyAuthError(error) });
            return;
          }
          const role = parseRole(data?.role);
          if (!data || !role) {
            setProfileState({ kind: "missing" });
            return;
          }
          setProfileState({
            kind: "loaded",
            profile: { id: data.id, email: data.email, fullName: data.full_name ?? null, role },
          });
        },
        (error: unknown) => {
          if (!cancelled) setProfileState({ kind: "error", message: friendlyAuthError(error as Error) });
        },
      );

    return () => {
      cancelled = true;
    };
  }, [userId, reloadKey]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(friendlyAuthError(error));
  }, []);

  const signUp = useCallback(async (fullName: string, email: string, password: string) => {
    if (!isAllowedSignupEmail(email)) throw new Error(SIGNUP_DOMAIN_MESSAGE);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    // The database rejects other domains with a generic "Database error saving new user".
    if (error && /database error saving new user/i.test(error.message)) throw new Error(SIGNUP_DOMAIN_MESSAGE);
    if (error) throw new Error(friendlyAuthError(error));
    return { needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    // Even if the server call fails, the local session is cleared; make sure the UI follows.
    if (error) setUser(null);
  }, []);

  const reloadProfile = useCallback(() => setReloadKey(key => key + 1), []);

  const value = useMemo<AuthContextValue>(() => {
    let status: AuthStatus;
    if (user === undefined) status = "loading";
    else if (user === null) status = "signed-out";
    // The id check stops a previous user's profile from showing for one render after a user switch.
    else if (profileState.kind === "loaded" && profileState.profile.id === user.id) status = "ready";
    else if (profileState.kind === "missing") status = "no-role";
    else if (profileState.kind === "error") status = "error";
    else status = "loading";

    const profile = status === "ready" && profileState.kind === "loaded" ? profileState.profile : null;
    return {
      status,
      user: user ?? null,
      profile,
      role: profile?.role ?? null,
      error: profileState.kind === "error" ? profileState.message : null,
      signIn,
      signUp,
      signOut,
      reloadProfile,
    };
  }, [user, profileState, signIn, signUp, signOut, reloadProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
