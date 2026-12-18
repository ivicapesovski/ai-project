import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { AuthProvider } from "@/auth/AuthProvider";
import { StatusScreen } from "@/components/StatusScreen";
import { isSupabaseConfigured } from "@/lib/supabase";
import { AppRoutes } from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isSupabaseConfigured ? (
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    ) : (
      <StatusScreen title="Supabase is not configured">
        <p>
          Copy <code>.env.example</code> to <code>.env</code>, fill in your Supabase URL and publishable key, then restart
          the dev server.
        </p>
      </StatusScreen>
    )}
  </StrictMode>,
);
