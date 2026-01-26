import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { 
  ArrowLeft, 
  MapPin, 
  Wrench, 
  Clock, 
  MessageSquare, 
  Star,
  AlertTriangle,
  CheckCircle2,
  PlayCircle,
  UserCheck,
  Clock4,
  Phone,
  Mail,
  Flag,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Mission, User, MissionRequest, Rating } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface MissionDetails extends Mission {
  company?: User;
  worker?: User;
  requests?: (MissionRequest & { worker?: User })[];
  rating?: Rating;
}

const statusConfig = {
  pending: { label: "Pending", icon: Clock4, className: "bg-muted text-muted-foreground" },
  worker_accepted: { label: "Worker Accepted", icon: UserCheck, className: "bg-chart-2/10 text-chart-2" },
  worker_approved: { label: "Approved", icon: CheckCircle2, className: "bg-chart-3/10 text-chart-3" },
  started: { label: "Work Undertaken", icon: PlayCircle, className: "bg-chart-1/10 text-chart-1" },
  completed: { label: "Completed", icon: CheckCircle2, className: "bg-chart-3/10 text-chart-3" },
};

const priorityConfig = {
  low: { label: "Low", className: "bg-muted text-muted-foreground" },
  medium: { label: "Medium", className: "bg-chart-2/10 text-chart-2" },
  high: { label: "High", className: "bg-destructive/10 text-destructive" },
};

export default function MissionDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingComment, setRatingComment] = useState("");
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);

  const { data: mission, isLoading } = useQuery<MissionDetails>({
    queryKey: ["/api/missions", id],
    retry: false,
    refetchInterval: 5000,
  });

  const acceptMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/missions/${id}/request`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/missions/available"] });
      toast({ title: "Mission accepted!", description: "Waiting for company approval." });
    },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const approveMutation = useMutation({
    mutationFn: (requestId: string) => apiRequest("POST", `/api/mission-requests/${requestId}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions", id] });
      toast({ title: "Worker approved!", description: "The worker can now start the job." });
    },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const rejectMutation = useMutation({
    mutationFn: (requestId: string) => apiRequest("POST", `/api/mission-requests/${requestId}/reject`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions", id] });
      toast({ title: "Request rejected", description: "The worker request has been rejected." });
    },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const startMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/missions/${id}/start`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions", id] });
      toast({ title: "Mission started!", description: "Good luck with the repair work." });
    },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const completeMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/missions/${id}/complete`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions", id] });
      toast({ title: "Mission completed!", description: "Great job!" });
    },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const rateMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/missions/${id}/rate`, { 
      rating: ratingValue, 
      comment: ratingComment 
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions", id] });
      setRatingDialogOpen(false);
      toast({ title: "Rating submitted!", description: "Thank you for your feedback." });
    },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (!mission) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Mission not found</p>
          <Button onClick={() => setLocation("/")} className="mt-4">Go back</Button>
        </div>
      </DashboardLayout>
    );
  }

  const status = statusConfig[mission.status];
  const priority = priorityConfig[mission.priority];
  const StatusIcon = status.icon;

  const isCompanyOwner = user?.role === "company" && user.id === mission.companyId;
  const isAssignedWorker = user?.role === "worker" && user.id === mission.workerId;
  const canRate = isCompanyOwner && mission.status === "completed" && !mission.rating;
  const canEdit = isCompanyOwner && mission.status === "pending";
  const pendingRequests = mission.requests?.filter((r) => r.status === "pending") || [];

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/")} data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-4">
              <h1 className="text-2xl font-bold" data-testid="text-mission-title">{mission.title}</h1>
              {canEdit && (
                <Button variant="outline" size="sm" onClick={() => setLocation(`/edit-mission/${mission.id}`)} data-testid="button-edit-mission">
                  Edit Mission
                </Button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <Badge className={status.className}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {status.label}
              </Badge>
              <Badge variant="outline" className={priority.className}>
                {mission.priority === "high" && <AlertTriangle className="w-3 h-3 mr-1" />}
                {priority.label} Priority
              </Badge>
            </div>
          </div>
        </div>

        {mission.images && mission.images.length > 0 && (
          <div className="grid gap-2 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {mission.images.map((url, index) => (
              <div key={index} className="aspect-video rounded-md overflow-hidden bg-muted">
                <img src={url} alt={`Image ${index + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Issue Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm">{mission.description}</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Wrench className="w-4 h-4" />
                  <span className="font-mono">{mission.machineType}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>
                    {mission.createdAt
                      ? formatDistanceToNow(new Date(mission.createdAt), { addSuffix: true })
                      : "Recently"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p>{mission.buildingStreet}</p>
                  <p>{mission.areaLocality}</p>
                  <p>{mission.city}, {mission.district}</p>
                  <p>{mission.state} - {mission.pincode}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {mission.company && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Posted By</CardTitle>
            </CardHeader>
            <CardContent>
              <UserInfoCard user={mission.company} onMessage={() => setLocation(`/messages?userId=${mission.company!.id}`)} />
            </CardContent>
          </Card>
        )}

        {mission.worker && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle className="text-lg">Assigned Worker</CardTitle>
              {canRate && (
                <Dialog open={ratingDialogOpen} onOpenChange={setRatingDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" data-testid="button-rate-worker">
                      <Star className="w-4 h-4 mr-2" />
                      Rate Worker
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Rate Worker</DialogTitle>
                      <DialogDescription>
                        How was your experience with {mission.worker.fullName}?
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="flex justify-center gap-2">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setRatingValue(value)}
                            className="p-1"
                            data-testid={`button-star-${value}`}
                          >
                            <Star
                              className={`w-8 h-8 ${
                                value <= ratingValue 
                                  ? "fill-chart-2 text-chart-2" 
                                  : "text-muted-foreground"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <Textarea
                        placeholder="Leave a comment (optional)"
                        value={ratingComment}
                        onChange={(e) => setRatingComment(e.target.value)}
                        data-testid="input-rating-comment"
                      />
                      <Button 
                        onClick={() => rateMutation.mutate()} 
                        className="w-full"
                        disabled={rateMutation.isPending}
                        data-testid="button-submit-rating"
                      >
                        {rateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Submit Rating
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </CardHeader>
            <CardContent>
              <UserInfoCard 
                user={mission.worker} 
                onMessage={() => setLocation(`/messages?userId=${mission.worker!.id}`)}
                onViewProfile={() => setLocation(`/worker-profile/${mission.worker!.id}`)}
                showRating
              />
            </CardContent>
          </Card>
        )}

        {isCompanyOwner && pendingRequests.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Worker Applications ({pendingRequests.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingRequests.map((request) => (
                <div key={request.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-lg border bg-muted/50">
                  {request.worker && (
                    <UserInfoCard 
                      user={request.worker} 
                      onViewProfile={() => setLocation(`/worker-profile/${request.worker!.id}`)}
                      showRating
                      compact
                    />
                  )}
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => approveMutation.mutate(request.id)}
                      disabled={approveMutation.isPending}
                      data-testid={`button-approve-worker-${request.id}`}
                    >
                      {approveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Approve
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => rejectMutation.mutate(request.id)}
                      disabled={rejectMutation.isPending}
                      data-testid={`button-reject-worker-${request.id}`}
                    >
                      {rejectMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {mission.rating && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Rating</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 mb-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < mission.rating!.rating 
                        ? "fill-chart-2 text-chart-2" 
                        : "text-muted-foreground"
                    }`}
                  />
                ))}
              </div>
              {mission.rating.comment && (
                <p className="text-sm text-muted-foreground">{mission.rating.comment}</p>
              )}
            </CardContent>
          </Card>
        )}

        <div className="flex flex-wrap gap-4">
          {user?.role === "worker" && mission.status === "pending" && !isAssignedWorker && (
            <Button 
              onClick={() => acceptMutation.mutate()}
              disabled={acceptMutation.isPending}
              data-testid="button-accept-mission"
            >
              {acceptMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Accept Mission
            </Button>
          )}

          {isAssignedWorker && mission.status === "worker_approved" && (
            <div className="flex flex-col gap-2">
              <Badge className="bg-chart-3/10 text-chart-3 w-fit">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                You got selected for this work
              </Badge>
              <Button 
                onClick={() => startMutation.mutate()}
                disabled={startMutation.isPending}
                data-testid="button-start-mission"
              >
                {startMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Start Work
              </Button>
            </div>
          )}

          {isAssignedWorker && mission.status === "started" && (
            <p className="text-muted-foreground italic">Work in progress...</p>
          )}

          {isCompanyOwner && mission.status === "started" && (
            <Button 
              onClick={() => completeMutation.mutate()}
              disabled={completeMutation.isPending}
              data-testid="button-complete-mission"
            >
              {completeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Mark Work Completed
            </Button>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

interface UserInfoCardProps {
  user: User;
  onMessage?: () => void;
  onViewProfile?: () => void;
  showRating?: boolean;
  compact?: boolean;
}

function UserInfoCard({ user, onMessage, onViewProfile, showRating, compact }: UserInfoCardProps) {
  const initials = user.fullName?.split(" ").map(n => n[0]).join("").toUpperCase() || "U";

  return (
    <div className={`flex items-start gap-4 ${compact ? "" : "flex-wrap sm:flex-nowrap"}`}>
      <Avatar className={compact ? "h-10 w-10" : "h-12 w-12"}>
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="font-medium">{user.fullName}</p>
        {showRating && user.averageRating !== null && user.averageRating !== undefined && user.averageRating > 0 && (
          <div className="flex items-center gap-1 text-sm">
            <Star className="w-3 h-3 fill-chart-2 text-chart-2" />
            <span>{(user.averageRating / 10).toFixed(1)}</span>
            <span className="text-muted-foreground">
              ({user.totalRatings} {user.totalRatings === 1 ? "review" : "reviews"})
            </span>
          </div>
        )}
        <div className="flex flex-wrap gap-2 mt-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Mail className="w-3 h-3" />
            {user.email}
          </span>
          <span className="flex items-center gap-1">
            <Phone className="w-3 h-3" />
            {user.phone}
          </span>
        </div>
      </div>
      <div className="flex gap-2">
        {onMessage && (
          <Button variant="outline" size="sm" onClick={onMessage} data-testid="button-message-user">
            <MessageSquare className="w-4 h-4" />
          </Button>
        )}
        {onViewProfile && (
          <Button variant="outline" size="sm" onClick={onViewProfile} data-testid="button-view-profile">
            View Profile
          </Button>
        )}
      </div>
    </div>
  );
}
