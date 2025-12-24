import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { 
  LayoutDashboard, 
  Briefcase, 
  UserCircle, 
  ShieldAlert, 
  LogOut, 
  PlusCircle, 
  Menu,
  X,
  Moon,
  Sun
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";

export function LayoutShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return <>{children}</>;

  const NavContent = () => (
    <div className="flex flex-col h-full bg-card border-r border-border/50">
      <div className="p-6 border-b border-border/50">
        <h1 className="text-2xl font-display font-bold text-primary tracking-tight">
          MISSION<span className="text-foreground">FIX</span>
        </h1>
        <p className="text-xs text-muted-foreground mt-1 font-mono uppercase tracking-wider">Industrial Solutions</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {user.role === "company" && (
          <>
            <NavItem href="/dashboard" icon={<LayoutDashboard />} label="Dashboard" active={location === "/dashboard"} />
            <NavItem href="/missions/new" icon={<PlusCircle />} label="Create Mission" active={location === "/missions/new"} />
          </>
        )}

        {user.role === "worker" && (
          <>
            <NavItem href="/worker" icon={<LayoutDashboard />} label="Find Missions" active={location === "/worker"} />
            <NavItem href="/my-jobs" icon={<Briefcase />} label="My Jobs" active={location === "/my-jobs"} />
            <NavItem href="/profile" icon={<UserCircle />} label="My Portfolio" active={location === "/profile"} />
          </>
        )}

        {user.role === "admin" && (
          <>
            <NavItem href="/admin" icon={<ShieldAlert />} label="Admin Panel" active={location === "/admin"} />
          </>
        )}
      </nav>

      <div className="p-4 border-t border-border/50 bg-muted/20 space-y-3">
        <Button 
          variant="outline" 
          size="sm"
          className="w-full justify-start"
          onClick={toggleTheme}
        >
          {theme === "light" ? <Moon className="mr-2 h-4 w-4" /> : <Sun className="mr-2 h-4 w-4" />}
          {theme === "light" ? "Dark Mode" : "Light Mode"}
        </Button>
        
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 border-2 border-primary/20">
            <AvatarFallback className="bg-primary/10 text-primary font-bold">
              {user.fullName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.fullName}</p>
            <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start text-muted-foreground hover:text-destructive hover:border-destructive/30"
          onClick={() => logout()}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Log Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 fixed h-full z-30">
        <NavContent />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden fixed top-4 left-4 z-50">
            <Menu className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-72">
          <NavContent />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-y-auto min-h-screen">
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}

function NavItem({ href, icon, label, active }: { href: string; icon: ReactNode; label: string; active: boolean }) {
  return (
    <Link 
      href={href} 
      className={`
        flex items-center px-4 py-3 rounded-md transition-all duration-200 group
        ${active 
          ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 font-medium" 
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }
      `}
    >
      <span className={`mr-3 ${active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-primary"}`}>
        {icon}
      </span>
      {label}
    </Link>
  );
}
