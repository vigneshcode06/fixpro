import { useAuth } from "@/hooks/use-auth";
import { useMissions } from "@/hooks/use-missions";
import { MissionCard } from "@/components/mission-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase } from "lucide-react";

export default function MyJobs() {
  const { user } = useAuth();
  const { data: missions, isLoading } = useMissions({ role: "worker" }); // Fetch all, filtering is minimal

  // Filter for missions where I am the assigned worker
  const myJobs = missions?.filter(m => m.workerId === user?.id) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">My Jobs</h1>
        <p className="text-muted-foreground mt-1">Track your assigned and completed missions.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2].map(i => <Skeleton key={i} className="h-64 w-full rounded-sm" />)}
        </div>
      ) : myJobs.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 border border-dashed border-border rounded-sm">
          <div className="bg-background w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-border">
            <Briefcase className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-bold mb-2">No Jobs Yet</h3>
          <p className="text-muted-foreground">Browse available missions to find your first job.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myJobs.map((mission) => (
            <MissionCard key={mission.id} mission={mission} />
          ))}
        </div>
      )}
    </div>
  );
}
