import { Navigate, useLocation } from "react-router";
import { VesperGlassAuth, type AuthRequest } from "@/components/ui/vesper-glass-auth";
import { AuthScene } from "@/components/auth/AuthScene";
import { LoadingScreen } from "@/components/StatusScreen";
import { useAuth } from "@/auth/AuthProvider";
import { ROLE_HOME } from "@/auth/roles";

export function AuthPage() {
  const { status, role, signIn, signUp } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  if (status === "loading") return <LoadingScreen />;
  if (status !== "signed-out") {
    return <Navigate to={from && from !== "/login" ? from : role ? ROLE_HOME[role] : "/"} replace />;
  }

  async function handleSubmit(request: AuthRequest) {
    if (request.mode === "signin") {
      await signIn(request.email, request.password);
      return "Signed in.";
    }
    if (request.mode === "signup") {
      const { needsConfirmation } = await signUp(request.name, request.email, request.password);
      return needsConfirmation
        ? "Account created. Check your email to confirm your address, then sign in."
        : "Account created.";
    }
  }

  return (
    <AuthScene>
      <VesperGlassAuth
        brand="Workspace"
        onSubmit={handleSubmit}
        showReset={false}
        showSocial={false}
        showRemember={false}
      />
    </AuthScene>
  );
}
