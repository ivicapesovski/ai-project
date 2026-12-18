import { Navigate, Route, Routes } from "react-router";
import { RequireAuth, RequireRole, RoleHomeRedirect } from "@/auth/guards";
import { AppLayout } from "@/components/AppLayout";
import { AuthPage } from "@/pages/AuthPage";
import { EmployeeHome, ManagerHome } from "@/pages/WelcomePages";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<RoleHomeRedirect />} />
          <Route element={<RequireRole allow={["manager"]} />}>
            <Route path="/manager" element={<ManagerHome />} />
          </Route>
          <Route element={<RequireRole allow={["manager", "employee"]} />}>
            <Route path="/employee" element={<EmployeeHome />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
