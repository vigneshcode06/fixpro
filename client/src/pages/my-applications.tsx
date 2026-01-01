import { LayoutShell } from "@/components/layout-shell";
import { useQuery } from "@tanstack/react-query";
import { missionApplications, missions, type Mission, type MissionApplication } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Briefcase, Calendar, CheckCircle2, Clock, XCircle } from "lucide-react";

export default function MyApplications() {
  const { data: applications, isLoading } = useQuery<(MissionApplication & { mission: Mission })[]>({
    queryKey: ["/api/my-applications"],
  });

  return (
    <LayoutShell>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display">My Applications</h1>
        <p className="text-muted-foreground mt-1">Track the status of your mission applications.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : !applications || applications.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Briefcase className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No applications yet</h3>
            <p className="text-sm text-muted-foreground">Browse missions and start applying to see them here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {applications.map((app) => (
            <Card key={app.id} className="card-premium">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold">{app.mission.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Applied {new Date(app.createdAt!).toLocaleDateString()}
                      </span>
                      <span>{app.mission.city}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {app.status === 'approved' && (
                      <Badge className="bg-green-500/10 text-green-600 border-green-500/20 gap-1 px-3">
                        <CheckCircle2 className="w-3 h-3" /> Approved
                      </Badge>
                    )}
                    {app.status === 'pending' && (
                      <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20 gap-1 px-3">
                        <Clock className="w-3 h-3" /> Pending
                      </Badge>
                    )}
                    {app.status === 'rejected' && (
                      <Badge className="bg-red-500/10 text-red-600 border-red-500/20 gap-1 px-3">
                        <XCircle className="w-3 h-3" /> Rejected
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </LayoutShell>
  );
}
