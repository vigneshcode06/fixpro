import { useRoute, useLocation } from "wouter";
import { useMission, useAssignWorker, useUpdateMissionStatus } from "@/hooks/use-missions";
import { useAuth } from "@/hooks/use-auth";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { ChevronLeft, MapPin, Calendar, CheckCircle2, AlertTriangle, User, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { useState } from "react";

export default function MissionDetails() {
  const [, params] = useRoute("/missions/:id");
  const id = parseInt(params?.id || "0");
  const { data: mission, isLoading } = useMission(id);
  const { user } = useAuth();
  const { mutate: updateStatus, isPending: isUpdating } = useUpdateMissionStatus();
  const { mutate: assignWorker, isPending: isAssigning } = useAssignWorker();
  const [, setLocation] = useLocation();

  if (isLoading) return <div className="max-w-4xl mx-auto p-8"><Skeleton className="h-96 w-full" /></div>;
  if (!mission) return <div className="text-center p-20">Mission not found</div>;

  const isOwner = user?.id === mission.companyId;
  const isAssignedWorker = user?.id === mission.workerId;
  
  // Handlers
  const handleAccept = () => {
    // In a real app, this would likely be a "request to accept" or immediate assignment
    // For MVP, worker assigns themselves if pending
    if (user?.id) assignWorker({ id: mission.id, workerId: user.id });
  };

  const handleStatusChange = (status: "In Progress" | "Completed" | "Cancelled") => {
    updateStatus({ id: mission.id, status });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <Button variant="ghost" className="pl-0 hover:pl-2 transition-all" onClick={() => window.history.back()}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <span className="text-xs font-mono text-muted-foreground">MISSION ID: {mission.id.toString().padStart(6, '0')}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="industrial-card border-t-4 border-t-primary">
            <CardHeader>
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h1 className="text-2xl font-display font-bold text-foreground mb-2">{mission.title}</h1>
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline" className="rounded-sm font-normal"><MapPin className="h-3 w-3 mr-1" /> {mission.city}</Badge>
                    <Badge variant="outline" className="rounded-sm font-normal"><Calendar className="h-3 w-3 mr-1" /> {format(new Date(mission.createdAt!), 'MMM d, yyyy')}</Badge>
                  </div>
                </div>
                <StatusBadge status={mission.status || "Pending"} className="text-sm px-3 py-1" />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">Description</h3>
                <p className="leading-relaxed">{mission.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 bg-muted/20 p-4 rounded-sm border border-border">
                <div>
                  <span className="text-xs uppercase text-muted-foreground block mb-1">Machine Type</span>
                  <span className="font-medium">{mission.machineType}</span>
                </div>
                <div>
                  <span className="text-xs uppercase text-muted-foreground block mb-1">Priority</span>
                  <span className={`font-bold ${mission.priority === 'High' ? 'text-destructive' : 'text-foreground'}`}>
                    {mission.priority} Priority
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Panel */}
          {user?.role === "worker" && !isAssignedWorker && mission.status === "Pending" && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-primary">Interested in this mission?</h3>
                  <p className="text-sm text-muted-foreground">Accept this job to start working.</p>
                </div>
                <Button onClick={handleAccept} disabled={isAssigning} className="btn-primary-industrial">
                  {isAssigning ? "Accepting..." : "Accept Mission"}
                </Button>
              </CardContent>
            </Card>
          )}

          {isAssignedWorker && (
            <Card className="border-l-4 border-l-green-500">
              <CardContent className="p-6">
                <h3 className="font-bold mb-4">Worker Controls</h3>
                <div className="flex gap-3">
                  {mission.status !== "In Progress" && mission.status !== "Completed" && (
                    <Button onClick={() => handleStatusChange("In Progress")} disabled={isUpdating}>
                      Start Work
                    </Button>
                  )}
                  {mission.status === "In Progress" && (
                    <Button onClick={() => handleStatusChange("Completed")} className="bg-green-600 hover:bg-green-700" disabled={isUpdating}>
                      Mark Complete
                    </Button>
                  )}
                  <Button variant="outline" asChild>
                    <Link href={`/messages/${mission.id}`}>
                      <MessageSquare className="h-4 w-4 mr-2" /> Chat with Company
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Company Details</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12 rounded-sm bg-muted">
                  <AvatarFallback className="rounded-sm text-lg font-bold">CO</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold">Company #{mission.companyId}</p>
                  <p className="text-xs text-muted-foreground">{mission.city}, {mission.state}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Assigned Worker</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {mission.workerId ? (
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 rounded-sm bg-muted">
                    <AvatarFallback className="rounded-sm text-lg font-bold bg-primary/10 text-primary">WK</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-bold">Worker #{mission.workerId}</p>
                    <p className="text-xs text-muted-foreground">Status: {mission.status}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 text-muted-foreground text-sm italic">
                  No worker assigned yet.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
