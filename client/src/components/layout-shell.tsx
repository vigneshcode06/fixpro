import { Link, useLocation } from "wouter";
import { useUser, useLogout } from "@/hooks/use-auth";
import { 
  Loader2, 
  LogOut, 
  Menu, 
  LayoutDashboard, 
  Briefcase, 
  User as UserIcon, 
  ShieldAlert,
  MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading } = useUser();
  const { mutate: logout } = useLogout();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <div className="min-h-screen">{children}</div>;
  }

  const NavLink = ({ href, icon: Icon, label }: { href: string; icon: any; label: string }) => {
    const isActive = location === href;
    return (
      <Link href={href}>
        <div className={`
          flex items-center gap-2 px-4 py-2 rounded-md transition-colors cursor-pointer
          ${isActive 
            ? "bg-primary text-primary-foreground shadow-md" 
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}
        `}>
          <Icon className="h-4 w-4" />
          <span className="font-medium">{label}</span>
        </div>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <div className="h-8 w-8 bg-primary rounded flex items-center justify-center">
                  <span className="text-white font-bold font-display text-xl">M</span>
                </div>
                <span className="text-xl font-bold font-display text-slate-900">MissionFix</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-2">
              {user.role === "company" && (
                <>
                  <NavLink href="/company/dashboard" icon={LayoutDashboard} label="Dashboard" />
                  <NavLink href="/company/create-mission" icon={Briefcase} label="New Mission" />
                </>
              )}
              {user.role === "worker" && (
                <>
                  <NavLink href="/worker/dashboard" icon={LayoutDashboard} label="Find Missions" />
                  <NavLink href="/worker/my-jobs" icon={Briefcase} label="My Jobs" />
                  <NavLink href="/worker/portfolio" icon={UserIcon} label="Portfolio" />
                </>
              )}
              {user.role === "admin" && (
                <>
                  <NavLink href="/admin/users" icon={UserIcon} label="Users" />
                  <NavLink href="/admin/reports" icon={ShieldAlert} label="Reports" />
                </>
              )}
              <NavLink href="/messages" icon={MessageSquare} label="Messages" />
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:block text-right">
              <p className="text-sm font-medium text-slate-900">{user.fullName}</p>
              <p className="text-xs text-slate-500 capitalize">{user.role}</p>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar>
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {user.fullName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuItem onClick={() => logout()} className="text-red-600 focus:text-red-600 cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu Button */}
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
