import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import CompanyDashboard from "@/pages/company-dashboard";
import WorkerMissions from "@/pages/worker-missions";
import MyApplications from "@/pages/my-applications";
import { Button } from "@/components/ui/button";
import AdminDashboard from "@/pages/admin-dashboard";
import SettingsPage from "@/pages/settings";
import WorkerProfile from "@/pages/worker-profile";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

import { ThemeProvider } from "@/components/theme-provider";

function ProtectedRoute({ component: Component, roles }: { component: any, roles: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  if (!roles.includes(user.role)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center">
        <h1 className="text-4xl font-bold mb-4">403</h1>
        <p className="text-muted-foreground mb-8">You don't have permission to access this page.</p>
        <Button onClick={() => window.location.href = '/'}>Go Home</Button>
      </div>
    );
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={AuthPage} />
      
      {/* Company Routes */}
      <Route path="/company/dashboard">
        <ProtectedRoute component={CompanyDashboard} roles={['company']} />
      </Route>

      {/* Worker Routes */}
      <Route path="/missions">
        <ProtectedRoute component={WorkerMissions} roles={['worker']} />
      </Route>

      <Route path="/my-applications">
        <ProtectedRoute component={MyApplications} roles={['worker']} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin">
        <ProtectedRoute component={AdminDashboard} roles={['admin']} />
      </Route>

      <Route path="/settings">
        <ProtectedRoute component={SettingsPage} roles={['company', 'worker', 'admin']} />
      </Route>

      <Route path="/worker/:id">
        <ProtectedRoute component={WorkerProfile} roles={['company', 'worker', 'admin']} />
      </Route>

      {/* Shared Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
