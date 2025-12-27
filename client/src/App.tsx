import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LayoutShell } from "@/components/layout-shell";
import { useUser } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

// Pages
import LoginPage from "@/pages/auth/login";
import RegisterPage from "@/pages/auth/register";
import CompanyDashboard from "@/pages/company/dashboard";
import CreateMissionPage from "@/pages/company/create-mission";
import WorkerDashboard from "@/pages/worker/dashboard";
import AdminUsersPage from "@/pages/admin/users";
import NotFound from "@/pages/not-found";

// Protected Route Wrapper
function ProtectedRoute({ 
  component: Component, 
  allowedRoles 
}: { 
  component: React.ComponentType, 
  allowedRoles: ("company" | "worker" | "admin")[] 
}) {
  const { data: user, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (!allowedRoles.includes(user.role as any)) {
    // Redirect to their appropriate dashboard if they try to access wrong pages
    if (user.role === "company") return <Redirect to="/company/dashboard" />;
    if (user.role === "worker") return <Redirect to="/worker/dashboard" />;
    if (user.role === "admin") return <Redirect to="/admin/users" />;
    return <Redirect to="/login" />;
  }

  return <Component />;
}

function Router() {
  const { data: user, isLoading } = useUser();

  if (isLoading) return null; // Or a splash screen

  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />

      {/* Root Redirect Logic */}
      <Route path="/">
        {user ? (
          user.role === "company" ? <Redirect to="/company/dashboard" /> :
          user.role === "worker" ? <Redirect to="/worker/dashboard" /> :
          <Redirect to="/admin/users" />
        ) : (
          <Redirect to="/login" />
        )}
      </Route>

      {/* Protected Routes wrapped in Layout */}
      <LayoutShell>
        {/* Company Routes */}
        <Route path="/company/dashboard">
          <ProtectedRoute component={CompanyDashboard} allowedRoles={["company"]} />
        </Route>
        <Route path="/company/create-mission">
          <ProtectedRoute component={CreateMissionPage} allowedRoles={["company"]} />
        </Route>

        {/* Worker Routes */}
        <Route path="/worker/dashboard">
          <ProtectedRoute component={WorkerDashboard} allowedRoles={["worker"]} />
        </Route>
        {/* Reuse worker dashboard for simplicity but with different active tab logic if needed */}
        <Route path="/worker/my-jobs">
          <ProtectedRoute component={WorkerDashboard} allowedRoles={["worker"]} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/users">
          <ProtectedRoute component={AdminUsersPage} allowedRoles={["admin"]} />
        </Route>
        
        {/* Catch-all 404 inside layout */}
        <Route component={NotFound} />
      </LayoutShell>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
