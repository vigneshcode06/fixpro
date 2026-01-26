import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ClipboardList, CheckCircle2, Clock, Users, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardLayout } from "@/components/dashboard-layout";
import { MissionCard } from "@/components/mission-card";
import { StatsCard } from "@/components/stats-card";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Mission, User, MissionRequest } from "@shared/schema";

interface MissionWithDetails extends Mission {
  company?: User;
  worker?: User;
  requests?: (MissionRequest & { worker?: User })[];
}

export default function CompanyDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: missions, isLoading } = useQuery<MissionWithDetails[]>({
    queryKey: ["/api/missions"],
    refetchInterval: 5000,
  });

  const approveWorkerMutation = useMutation({
    mutationFn: async ({ requestId }: { requestId: string }) => {
      return apiRequest("POST", `/api/mission-requests/${requestId}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions"] });
      toast({ title: "Worker approved", description: "The worker has been assigned to this mission." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const rejectWorkerMutation = useMutation({
    mutationFn: async ({ requestId }: { requestId: string }) => {
      return apiRequest("POST", `/api/mission-requests/${requestId}/reject`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions"] });
      toast({ title: "Request rejected", description: "The worker request has been rejected." });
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
      queryClient.invalidateQueries({ queryKey: ["/api/missions"] });
      toast({ title: "Mission completed!", description: "The work has been marked as finished." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMissionMutation = useMutation({
    mutationFn: async (missionId: string) => {
      return apiRequest("DELETE", `/api/missions/${missionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions"] });
      toast({ title: "Mission deleted", description: "The mission has been removed." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const pendingMissions = missions?.filter((m) => m.status === "pending") || [];
  const activeMissions = missions?.filter((m) => ["worker_accepted", "worker_approved", "started"].includes(m.status)) || [];
  const completedMissions = missions?.filter((m) => m.status === "completed") || [];
  const needsApproval = missions?.filter((m) => m.status === "worker_accepted") || [];

  const stats = [
    { title: "Total Missions", value: missions?.length || 0, icon: ClipboardList },
    { title: "Pending Approval", value: needsApproval.length, icon: Users },
    { title: "Active", value: activeMissions.length, icon: Clock },
    { title: "Completed", value: completedMissions.length, icon: CheckCircle2 },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-page-title">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.fullName}</p>
          </div>
          <Button onClick={() => setLocation("/company/create-mission")} className="gap-2" data-testid="button-new-mission">
            <Plus className="w-4 h-4" />
            New Mission
          </Button>
        </div>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatsCard key={stat.title} {...stat} />
          ))}
        </div>

        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all" data-testid="tab-all">All ({missions?.length || 0})</TabsTrigger>
            <TabsTrigger value="pending" data-testid="tab-pending">Pending ({pendingMissions.length})</TabsTrigger>
            <TabsTrigger value="approval" data-testid="tab-approval">Needs Approval ({needsApproval.length})</TabsTrigger>
            <TabsTrigger value="active" data-testid="tab-active">Active ({activeMissions.length})</TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">Completed ({completedMissions.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {isLoading ? (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-64 rounded-lg" />
                ))}
              </div>
            ) : missions?.length === 0 ? (
              <EmptyState onCreateMission={() => setLocation("/company/create-mission")} />
            ) : (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {missions?.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    worker={mission.worker}
                    actionType="company"
                    onView={() => setLocation(`/missions/${mission.id}`)}
                    onEdit={() => setLocation(`/edit-mission/${mission.id}`)}
                    onDelete={() => {
                      if (confirm("Are you sure you want to delete this mission?")) {
                        deleteMissionMutation.mutate(mission.id);
                      }
                    }}
                    onApprove={
                      mission.status === "worker_accepted" && mission.requests?.[0]
                        ? () => approveWorkerMutation.mutate({ 
                            requestId: mission.requests![0].id 
                          })
                        : undefined
                    }
                    onReject={
                      mission.status === "worker_accepted" && mission.requests?.[0]
                        ? () => rejectWorkerMutation.mutate({ 
                            requestId: mission.requests![0].id 
                          })
                        : undefined
                    }
                    isLoading={approveWorkerMutation.isPending || rejectWorkerMutation.isPending}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="pending" className="space-y-4">
            {pendingMissions.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No pending missions</p>
            ) : (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {pendingMissions.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    actionType="company"
                    onView={() => setLocation(`/missions/${mission.id}`)}
                    onEdit={() => setLocation(`/edit-mission/${mission.id}`)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="approval" className="space-y-4">
            {needsApproval.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No missions requiring approval</p>
            ) : (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {needsApproval.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    worker={mission.worker || mission.requests?.[0]?.worker}
                    actionType="company"
                    onView={() => setLocation(`/missions/${mission.id}`)}
                    onEdit={() => setLocation(`/edit-mission/${mission.id}`)}
                    onDelete={() => {
                      if (confirm("Are you sure you want to delete this mission?")) {
                        deleteMissionMutation.mutate(mission.id);
                      }
                    }}
                    onApprove={
                      mission.requests?.[0]
                        ? () => approveWorkerMutation.mutate({ 
                            requestId: mission.requests![0].id 
                          })
                        : undefined
                    }
                    onReject={
                      mission.requests?.[0]
                        ? () => rejectWorkerMutation.mutate({ 
                            requestId: mission.requests![0].id 
                          })
                        : undefined
                    }
                    isLoading={approveWorkerMutation.isPending || rejectWorkerMutation.isPending}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="active" className="space-y-4">
            {activeMissions.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No active missions</p>
            ) : (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {activeMissions.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    worker={mission.worker}
                    actionType="company"
                    onView={() => setLocation(`/missions/${mission.id}`)}
                    onComplete={
                      mission.status === "started"
                        ? () => completeMissionMutation.mutate(mission.id)
                        : undefined
                    }
                    isLoading={completeMissionMutation.isPending}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            {completedMissions.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No completed missions yet</p>
            ) : (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {completedMissions.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    worker={mission.worker}
                    actionType="company"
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

function EmptyState({ onCreateMission }: { onCreateMission: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <ClipboardList className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No missions yet</h3>
      <p className="text-muted-foreground mb-4 max-w-sm">
        Create your first mission to report a machine issue and find workers to help fix it.
      </p>
      <Button onClick={onCreateMission} className="gap-2" data-testid="button-create-first-mission">
        <Plus className="w-4 h-4" />
        Create Your First Mission
      </Button>
    </div>
  );
}
