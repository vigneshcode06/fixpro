import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Briefcase, CheckCircle2, Clock, PlayCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardLayout } from "@/components/dashboard-layout";
import { MissionCard } from "@/components/mission-card";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Mission, User } from "@shared/schema";

interface MissionWithCompany extends Mission {
  company?: User;
}

export default function WorkerMissions() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: missions, isLoading } = useQuery<MissionWithCompany[]>({
    queryKey: ["/api/missions", "worker"],
    refetchInterval: 5000,
  });

  const startMissionMutation = useMutation({
    mutationFn: async (missionId: string) => {
      return apiRequest("POST", `/api/missions/${missionId}/start`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions/worker"] });
      toast({ title: "Mission started!", description: "Good luck with the repair work." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const completeMissionMutation = useMutation({
    mutationFn: async (missionId: string) => {
      return apiRequest("POST", `/api/missions/${missionId}/complete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions/worker"] });
      toast({ title: "Mission completed!", description: "Great job! The company has been notified." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const pendingApproval = missions?.filter((m) => m.status === "worker_accepted") || [];
  const approved = missions?.filter((m) => m.status === "worker_approved") || [];
  const inProgress = missions?.filter((m) => m.status === "started") || [];
  const completed = missions?.filter((m) => m.status === "completed") || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">My Missions</h1>
          <p className="text-muted-foreground">Track and manage your assigned missions</p>
        </div>

        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="flex-wrap">
            <TabsTrigger value="all" data-testid="tab-all">All ({missions?.length || 0})</TabsTrigger>
            <TabsTrigger value="pending" data-testid="tab-pending">Pending Approval ({pendingApproval.length})</TabsTrigger>
            <TabsTrigger value="approved" data-testid="tab-approved">Ready to Start ({approved.length})</TabsTrigger>
            <TabsTrigger value="progress" data-testid="tab-progress">In Progress ({inProgress.length})</TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">Completed ({completed.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {isLoading ? (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-64 rounded-lg" />
                ))}
              </div>
            ) : missions?.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {missions?.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    company={mission.company}
                    actionType="worker"
                    onView={() => setLocation(`/missions/${mission.id}`)}
                    onStart={
                      mission.status === "worker_approved"
                        ? () => startMissionMutation.mutate(mission.id)
                        : undefined
                    }
                    isLoading={startMissionMutation.isPending}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="pending" className="space-y-4">
            {pendingApproval.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No missions pending approval</p>
            ) : (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {pendingApproval.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    company={mission.company}
                    actionType="worker"
                    showActions={false}
                    onView={() => setLocation(`/missions/${mission.id}`)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="approved" className="space-y-4">
            {approved.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No missions ready to start</p>
            ) : (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {approved.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    company={mission.company}
                    actionType="worker"
                    onView={() => setLocation(`/missions/${mission.id}`)}
                    onStart={() => startMissionMutation.mutate(mission.id)}
                    isLoading={startMissionMutation.isPending}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="progress" className="space-y-4">
            {inProgress.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No missions in progress</p>
            ) : (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {inProgress.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    company={mission.company}
                    actionType="worker"
                    onView={() => setLocation(`/missions/${mission.id}`)}
                    showActions={false}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            {completed.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No completed missions yet</p>
            ) : (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {completed.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    company={mission.company}
                    actionType="worker"
                    showActions={false}
                    onView={() => setLocation(`/missions/${mission.id}`)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <Briefcase className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No missions yet</h3>
      <p className="text-muted-foreground max-w-sm">
        You haven't accepted any missions yet. Browse available missions to get started.
      </p>
    </div>
  );
}
