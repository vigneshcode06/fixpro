import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LayoutShell } from "@/components/layout-shell";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { Loader2 } from "lucide-react";

// Pages
import AuthPage from "@/pages/auth-page";
import CompanyDashboard from "@/pages/company-dashboard";
import CreateMission from "@/pages/create-mission";
import MissionDetails from "@/pages/mission-details";
import WorkerDashboard from "@/pages/worker-dashboard";
import MyJobs from "@/pages/my-jobs";
import AdminDashboard from "@/pages/admin-dashboard";
import ProfilePortfolio from "@/pages/profile-portfolio";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component, allowedRoles }: { component: any, allowedRoles?: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!user) {
    return <Redirect to="/auth" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Redirect to="/" />;
  }

  return <Component />;
}

function Router() {
  const { user } = useAuth();

  return (
    <Switch>
      {/* Public / Auth */}
      <Route path="/auth" component={AuthPage} />
      
      {/* Role Redirector */}
      <Route path="/">
        {user ? (
          user.role === 'company' ? <Redirect to="/dashboard" /> :
          user.role === 'worker' ? <Redirect to="/worker" /> :
          <Redirect to="/admin" />
        ) : (
          <Redirect to="/auth" />
        )}
      </Route>

      {/* Protected Routes wrapped in Shell */}
      <Route path="/dashboard">
        <LayoutShell><ProtectedRoute component={CompanyDashboard} allowedRoles={['company']} /></LayoutShell>
      </Route>
      
      <Route path="/missions/new">
        <LayoutShell><ProtectedRoute component={CreateMission} allowedRoles={['company']} /></LayoutShell>
      </Route>
      
      <Route path="/missions/:id">
        <LayoutShell><ProtectedRoute component={MissionDetails} /></LayoutShell>
      </Route>
      
      <Route path="/worker">
        <LayoutShell><ProtectedRoute component={WorkerDashboard} allowedRoles={['worker']} /></LayoutShell>
      </Route>
      
      <Route path="/my-jobs">
        <LayoutShell><ProtectedRoute component={MyJobs} allowedRoles={['worker']} /></LayoutShell>
      </Route>

      <Route path="/profile">
        <LayoutShell><ProtectedRoute component={ProfilePortfolio} allowedRoles={['worker']} /></LayoutShell>
      </Route>

      <Route path="/admin">
        <LayoutShell><ProtectedRoute component={AdminDashboard} allowedRoles={['admin']} /></LayoutShell>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  useTheme(); // Initialize theme
  return <Router />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
