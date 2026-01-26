import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ClipboardList, CheckCircle2, Clock, Star, MapPin, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardLayout } from "@/components/dashboard-layout";
import { MissionCard } from "@/components/mission-card";
import { StatsCard } from "@/components/stats-card";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Mission, User } from "@shared/schema";

interface MissionWithCompany extends Mission {
  company?: User;
}

export default function WorkerDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: availableMissions, isLoading } = useQuery<MissionWithCompany[]>({
    queryKey: ["/api/missions/available"],
    refetchInterval: 5000,
  });

  const acceptMissionMutation = useMutation({
    mutationFn: async (missionId: string) => {
      return apiRequest("POST", `/api/missions/${missionId}/request`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions/available"] });
      queryClient.invalidateQueries({ queryKey: ["/api/missions", "my"] });
      toast({ title: "Mission accepted!", description: "Waiting for company approval." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const stats = [
    { title: "Available Missions", value: availableMissions?.length || 0, icon: ClipboardList },
    { title: "Your Location", value: user?.city || "N/A", icon: MapPin },
    { title: "Completed Jobs", value: user?.completedMissions || 0, icon: CheckCircle2 },
    { 
      title: "Your Rating", 
      value: user?.averageRating ? `${(user.averageRating / 10).toFixed(1)}/5` : "N/A", 
      icon: Star 
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Available Missions</h1>
          <p className="text-muted-foreground">
            Missions in {user?.city}, {user?.district} (Pincode: {user?.pincode})
          </p>
        </div>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatsCard key={stat.title} {...stat} />
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Missions Near You</h2>

          {isLoading ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64 rounded-lg" />
              ))}
            </div>
          ) : availableMissions?.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {availableMissions?.map((mission) => (
                <MissionCard
                  key={mission.id}
                  mission={mission}
                  company={mission.company}
                  actionType="worker"
                  onView={() => setLocation(`/missions/${mission.id}`)}
                  onAccept={() => acceptMissionMutation.mutate(mission.id)}
                  isLoading={acceptMissionMutation.isPending}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <MapPin className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No missions in your area</h3>
      <p className="text-muted-foreground max-w-sm">
        There are currently no available missions matching your location. Check back later for new opportunities.
      </p>
    </div>
  );
}
