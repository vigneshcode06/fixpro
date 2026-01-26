import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-provider";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import CompanyDashboard from "@/pages/company-dashboard";
import WorkerDashboard from "@/pages/worker-dashboard";
import WorkerMissions from "@/pages/worker-missions";
import AdminDashboard from "@/pages/admin-dashboard";
import CreateMission from "@/pages/create-mission";
import EditMission from "@/pages/edit-mission";
import MissionDetails from "@/pages/mission-details";
import Messages from "@/pages/messages";
import WorkerProfile from "@/pages/worker-profile";
import Portfolio from "@/pages/portfolio";
import Profile from "@/pages/profile";
import { Loader2 } from "lucide-react";

function ProtectedRoute({ 
  children, 
  allowedRoles 
}: { 
  children: React.ReactNode; 
  allowedRoles?: string[];
}) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }
  
  if (!user) {
    return <Redirect to="/login" />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Redirect to="/" />;
  }
  
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }
  
  if (user) {
    if (user.role === "admin") {
      return <Redirect to="/admin" />;
    } else if (user.role === "company") {
      return <Redirect to="/company" />;
    } else {
      return <Redirect to="/worker" />;
    }
  }
  
  return <>{children}</>;
}

function HomeRedirect() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }
  
  if (!user) {
    return <Redirect to="/login" />;
  }
  
  if (user.role === "admin") {
    return <Redirect to="/admin" />;
  } else if (user.role === "company") {
    return <Redirect to="/company" />;
  } else {
    return <Redirect to="/worker" />;
  }
}

function Router() {
  const { user } = useAuth();
  return (
    <Switch>
      <Route path="/" component={HomeRedirect} />
      
      <Route path="/login">
        <PublicRoute>
          <Login />
        </PublicRoute>
      </Route>
      
      <Route path="/signup">
        <PublicRoute>
          <Signup />
        </PublicRoute>
      </Route>
      
      <Route path="/company">
        <ProtectedRoute allowedRoles={["company"]}>
          <CompanyDashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/my-missions">
        <ProtectedRoute allowedRoles={["company", "worker"]}>
          {user?.role === "company" ? <CompanyDashboard /> : <WorkerMissions />}
        </ProtectedRoute>
      </Route>
      
      <Route path="/company/create-mission">
        <ProtectedRoute allowedRoles={["company"]}>
          <CreateMission />
        </ProtectedRoute>
      </Route>

      <Route path="/edit-mission/:id">
        <ProtectedRoute allowedRoles={["company"]}>
          <EditMission />
        </ProtectedRoute>
      </Route>
      
      <Route path="/worker">
        <ProtectedRoute allowedRoles={["worker"]}>
          <WorkerDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/worker/missions">
        <ProtectedRoute allowedRoles={["worker"]}>
          <WorkerMissions />
        </ProtectedRoute>
      </Route>
      
      <Route path="/worker/portfolio">
        <ProtectedRoute allowedRoles={["worker"]}>
          <Portfolio />
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin">
        <ProtectedRoute allowedRoles={["admin"]}>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/missions/:id">
        <ProtectedRoute>
          <MissionDetails />
        </ProtectedRoute>
      </Route>
      
      <Route path="/messages">
        <ProtectedRoute>
          <Messages />
        </ProtectedRoute>
      </Route>
      
      <Route path="/messages/:userId">
        <ProtectedRoute>
          <Messages />
        </ProtectedRoute>
      </Route>
      
      <Route path="/worker-profile/:id">
        <ProtectedRoute>
          <WorkerProfile />
        </ProtectedRoute>
      </Route>
      
      <Route path="/profile">
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="missionfix-theme">
        <TooltipProvider>
          <AuthProvider>
            <Toaster />
            <Router />
          </AuthProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
