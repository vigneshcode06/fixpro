import { useMissions, useAssignMission } from "@/hooks/use-missions";
import { useUser } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, AlertTriangle, Briefcase, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { format } from "date-fns";

export default function WorkerDashboard() {
  const { data: user } = useUser();
  const { data: missions, isLoading } = useMissions();
  const { mutate: assignMission, isPending } = useAssignMission();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  if (!user) return null;

  // Filter available missions (Pending status + In user's location)
  const availableMissions = missions?.filter(m => 
    m.status === "pending" && 
    (m.city === user.city || m.district === user.district || m.state === user.state)
  ) || [];

  // Filter user's active jobs
  const myJobs = missions?.filter(m => m.workerId === user.id) || [];

  const handleAcceptMission = (missionId: number) => {
    assignMission({ id: missionId, workerId: user.id }, {
      onSuccess: () => {
        toast({ title: "Mission Accepted", description: "You have been assigned to this mission." });
        queryClient.invalidateQueries({ queryKey: [api.missions.list.path] });
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Error", description: err.message });
      }
    });
  };

  const MissionCard = ({ mission, isAvailable = false }: { mission: any, isAvailable?: boolean }) => (
    <Card className="hover-card-effect mb-4">
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-48 h-32 flex-shrink-0 bg-slate-100 rounded-md overflow-hidden">
             {/* Industrial machine image */}
            <img 
              src={mission.images?.[0] || "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=800&q=80"} 
              alt={mission.title}
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="flex-1">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{mission.title}</h3>
                <div className="flex items-center text-sm text-slate-500 gap-2 mt-1">
                  <Badge variant="secondary">{mission.machineType}</Badge>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {mission.city}, {mission.district}
                  </span>
                </div>
              </div>
              <Badge className={
                mission.priority === "High" ? "bg-red-100 text-red-700 hover:bg-red-100" :
                mission.priority === "Medium" ? "bg-orange-100 text-orange-700 hover:bg-orange-100" :
                "bg-slate-100 text-slate-700 hover:bg-slate-100"
              }>
                {mission.priority} Priority
              </Badge>
            </div>
            
            <p className="text-slate-600 line-clamp-2 my-3 text-sm">{mission.description}</p>
            
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
              <span className="text-xs text-slate-400">Posted {format(new Date(mission.createdAt), 'MMM d, yyyy')}</span>
              
              {isAvailable ? (
                <Button onClick={() => handleAcceptMission(mission.id)} disabled={isPending}>
                  Accept Job
                </Button>
              ) : (
                <Badge variant="outline" className="capitalize px-3 py-1">
                  Status: {mission.status.replace("_", " ")}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Worker Dashboard</h1>
        <p className="text-slate-500">Find jobs in {user.city} and manage your assignments</p>
      </div>

      <Tabs defaultValue="available" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8">
          <TabsTrigger value="available" className="gap-2">
            <Briefcase className="h-4 w-4" /> Available Missions ({availableMissions.length})
          </TabsTrigger>
          <TabsTrigger value="my-jobs" className="gap-2">
            <CheckCircle className="h-4 w-4" /> My Active Jobs ({myJobs.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="space-y-4">
          {isLoading ? (
            <div className="text-center py-10">Loading...</div>
          ) : availableMissions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border border-dashed">
              <AlertTriangle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <h3 className="font-medium text-slate-900">No missions found nearby</h3>
              <p className="text-slate-500 text-sm mt-1">Check back later for new repair requests in your area.</p>
            </div>
          ) : (
            availableMissions.map(mission => (
              <MissionCard key={mission.id} mission={mission} isAvailable={true} />
            ))
          )}
        </TabsContent>

        <TabsContent value="my-jobs" className="space-y-4">
          {myJobs.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border border-dashed">
              <Briefcase className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <h3 className="font-medium text-slate-900">No active jobs</h3>
              <p className="text-slate-500 text-sm mt-1">Accept a mission from the Available tab to get started.</p>
            </div>
          ) : (
            myJobs.map(mission => (
              <MissionCard key={mission.id} mission={mission} isAvailable={false} />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
