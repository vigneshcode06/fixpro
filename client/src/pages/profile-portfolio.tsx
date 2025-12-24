import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function ProfilePortfolio() {
  const { user } = useAuth();
  
  if (!user) return null;

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <Card className="overflow-hidden border-t-4 border-t-primary">
        <div className="h-32 bg-zinc-900/5"></div>
        <CardContent className="-mt-12 relative px-8 pb-8">
          <div className="flex justify-between items-end">
            <div className="flex gap-4 items-end">
              <Avatar className="h-24 w-24 border-4 border-background shadow-lg text-3xl">
                <AvatarFallback className="bg-primary text-white font-bold">
                  {user.fullName.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="mb-2">
                <h1 className="text-2xl font-bold">{user.fullName}</h1>
                <p className="text-muted-foreground flex items-center gap-2">
                  {user.city}, {user.state}
                  <span className="w-1 h-1 rounded-full bg-zinc-300"></span>
                  <span className="capitalize">{user.role}</span>
                </p>
              </div>
            </div>
            <div className="mb-2">
              <Button>Edit Profile</Button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-8">
            <Stat label="Missions Completed" value={user.completedMissions || 0} />
            <Stat label="Rating" value={`${user.rating || 0}/5.0`} />
            <Stat label="Joined" value={new Date(user.createdAt || "").getFullYear()} />
          </div>

          {(user.specialization || user.bio) && (
            <>
              <Separator className="mt-8" />
              <div className="mt-6 space-y-4">
                {user.specialization && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold mb-2">Specialization</p>
                    <Badge variant="secondary" className="text-xs">{user.specialization}</Badge>
                  </div>
                )}
                {user.bio && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold mb-2">About</p>
                    <p className="text-sm leading-relaxed">{user.bio}</p>
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Portfolio Section */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-display font-bold">Work Portfolio</h2>
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-2" /> Add Project
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <PortfolioCard 
          title="CNC Maintenance" 
          desc="Complete overhaul of HAAS VF-2 spindle assembly." 
          date="Oct 2023"
        />
         <PortfolioCard 
          title="Hydraulic Press Repair" 
          desc="Fixed seal leaks on 50-ton industrial press." 
          date="Sep 2023"
        />
        <div className="border border-dashed border-border rounded-sm h-48 flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/10 cursor-pointer transition-colors">
          <Plus className="h-8 w-8 mb-2 opacity-50" />
          <span className="text-sm font-medium">Add to Portfolio</span>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string, value: string | number }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground uppercase tracking-wider font-bold mb-1">{label}</p>
      <p className="text-2xl font-bold font-mono">{value}</p>
    </div>
  );
}

function PortfolioCard({ title, desc, date }: { title: string, desc: string, date: string }) {
  return (
    <Card className="industrial-card h-full">
      <div className="h-32 bg-muted flex items-center justify-center text-muted-foreground text-xs">
        Project Image Mock
      </div>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold">{title}</h3>
          <span className="text-xs text-muted-foreground">{date}</span>
        </div>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </CardContent>
    </Card>
  );
}
