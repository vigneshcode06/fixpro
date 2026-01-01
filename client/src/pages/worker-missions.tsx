import { useState } from "react";
import { LayoutShell } from "@/components/layout-shell";
import { Link } from "wouter";
import { useMissions, useMissionActions } from "@/hooks/use-missions";
import { useQuery } from "@tanstack/react-query";
import { User } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Search, Calendar, AlertCircle, Users } from "lucide-react";
import { Loader2 } from "lucide-react";

function MissionCard({ mission }: { mission: any }) {
  const { applyToMission } = useMissionActions();
  const { data: assignedWorker } = useQuery<User>({
    queryKey: [`/api/users/${mission.workerId}`],
    enabled: !!mission.workerId
  });

  return (
    <Card key={mission.id} className="card-premium flex flex-col overflow-hidden">
      {mission.images && mission.images.length > 0 && (
        <div className="flex gap-2 p-3 pb-0 overflow-x-auto no-scrollbar">
          {mission.images.map((url: string, i: number) => (
            <img 
              key={i} 
              src={url} 
              alt={`Issue ${i + 1}`} 
              className="w-24 h-20 object-cover rounded-md border border-border flex-shrink-0"
            />
          ))}
        </div>
      )}
      <div className="p-5 flex-1 flex flex-col">
        <div className="mb-4">
          <div className="flex justify-between items-start mb-2">
            <div className="flex flex-col gap-1">
              <Badge variant={
                mission.priority === 'High' ? 'destructive' : 'secondary'
              }>
                {mission.priority} Priority
              </Badge>
              <Badge variant="outline" className="capitalize w-fit">
                {mission.status === 'in_progress' && assignedWorker 
                  ? `Taken by ${assignedWorker.name}`
                  : mission.status}
              </Badge>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(mission.createdAt!).toLocaleDateString()}
              </span>
              {mission.status === 'in_progress' && assignedWorker && (
                <Link href={`/worker/${assignedWorker.id}`}>
                  <Badge className="bg-accent/10 text-accent hover:bg-accent/20 cursor-pointer text-[10px] h-5">
                    <Users className="w-2 h-2 mr-1" />
                    @{assignedWorker.name.toLowerCase().replace(/\s+/g, '')}
                  </Badge>
                </Link>
              )}
            </div>
          </div>
          <h3 className="text-lg font-bold line-clamp-1">{mission.title}</h3>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
            <MapPin className="w-3 h-3" /> {mission.city}
          </p>
        </div>
        
        <p className="text-sm text-muted-foreground mb-6 flex-1 line-clamp-3">
          {mission.description}
        </p>

        <div className="mt-auto space-y-3">
          <div className="bg-secondary/50 p-2 rounded text-xs font-mono">
            Machine: {mission.machineType}
          </div>
          {mission.status === 'open' && (
            <Button 
              className="w-full btn-primary"
              onClick={() => applyToMission.mutate(mission.id)}
              disabled={applyToMission.isPending}
            >
              {applyToMission.isPending ? "Applying..." : "Apply for Mission"}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function WorkerMissions() {
  const { user } = useAuth();
  const { missions, isLoading } = useMissions();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMissions = missions?.filter(m => 
    (m.status === 'open' || m.status === 'pending' || m.status === 'in_progress') && (
      m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.machineType.toLowerCase().includes(searchTerm.toLowerCase())
    )
  ) || [];

  return (
    <LayoutShell>
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Find Missions</h1>
            <p className="text-muted-foreground mt-1">Browse open maintenance requests matching your skills.</p>
          </div>
          {user?.role === 'worker' && (user.specialties?.length || user.customSpecialty) && (
            <div className="flex flex-wrap gap-2">
              {user.specialties?.map((s: string) => (
                <Badge key={s} variant="outline" className="bg-primary/5 text-primary border-primary/20">
                  {s}
                </Badge>
              ))}
              {user.customSpecialty && (
                <Badge variant="outline" className="bg-accent/5 text-accent border-accent/20">
                  {user.customSpecialty}
                </Badge>
              )}
            </div>
          )}
        </div>
        
        <div className="mt-6 relative max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input 
            placeholder="Search by title, city, or machine..." 
            className="pl-10 input-modern bg-card"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filteredMissions.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-dashed">
          <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold">No missions found</h3>
          <p className="text-muted-foreground">Try adjusting your search criteria.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredMissions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} />
          ))}
        </div>
      )}
    </LayoutShell>
  );
}
