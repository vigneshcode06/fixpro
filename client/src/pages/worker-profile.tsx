import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, Star, MapPin, Phone, Mail, CheckCircle2, Flag, MessageSquare, Loader2 } from "lucide-react";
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
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User, Portfolio, Rating } from "@shared/schema";

interface WorkerProfile extends User {
  portfolio?: Portfolio[];
  ratings?: (Rating & { company?: User })[];
}

export default function WorkerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [reportReason, setReportReason] = useState("");
  const [reportDialogOpen, setReportDialogOpen] = useState(false);

  const { data: worker, isLoading: isLoadingWorker } = useQuery<User>({
    queryKey: ["/api/workers", id],
  });

  const { data: portfolio, isLoading: isLoadingPortfolio } = useQuery<Portfolio[]>({
    queryKey: ["/api/workers", id, "portfolio"],
    enabled: !!worker,
  });

  const { data: ratings, isLoading: isLoadingRatings } = useQuery<(Rating & { company?: User })[]>({
    queryKey: ["/api/workers", id, "ratings"],
    enabled: !!worker,
  });

  const isLoading = isLoadingWorker || isLoadingPortfolio || isLoadingRatings;

  const reportMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/reports", {
        reportedUserId: id,
        reason: reportReason,
      });
    },
    onSuccess: () => {
      setReportDialogOpen(false);
      setReportReason("");
      toast({ title: "Report submitted", description: "We will review this report shortly." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (!worker) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Worker not found</p>
          <Button onClick={() => setLocation("/")} className="mt-4">Go back</Button>
        </div>
      </DashboardLayout>
    );
  }

  const initials = worker.fullName?.split(" ").map(n => n[0]).join("").toUpperCase() || "W";
  const avgRating = worker.averageRating ? (worker.averageRating / 10).toFixed(1) : "0.0";

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/")} data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">Worker Profile</h1>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold" data-testid="text-worker-name">{worker.fullName}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-chart-2 text-chart-2" />
                        <span className="font-medium">{avgRating}</span>
                      </div>
                      <span className="text-muted-foreground text-sm">
                        ({worker.totalRatings || 0} reviews)
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setLocation(`/messages?userId=${worker.id}`)}
                      data-testid="button-message-worker"
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Message
                    </Button>
                    {user?.id !== worker.id && (
                      <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="icon" data-testid="button-report-worker">
                            <Flag className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Report User</DialogTitle>
                            <DialogDescription>
                              Please describe why you are reporting this user
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <Textarea
                              placeholder="Describe the issue..."
                              value={reportReason}
                              onChange={(e) => setReportReason(e.target.value)}
                              className="min-h-[100px]"
                              data-testid="input-report-reason"
                            />
                            <Button 
                              onClick={() => reportMutation.mutate()}
                              disabled={!reportReason.trim() || reportMutation.isPending}
                              className="w-full"
                              data-testid="button-submit-report"
                            >
                              {reportMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                              Submit Report
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="w-4 h-4" />
                    <span>{worker.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="w-4 h-4" />
                    <span>{worker.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground sm:col-span-2">
                    <MapPin className="w-4 h-4" />
                    <span>{worker.city}, {worker.district}, {worker.state}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4">
                  <Badge variant="secondary" className="gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {worker.completedMissions || 0} Jobs Completed
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {portfolio && portfolio.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Portfolio</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 grid-cols-2 md:grid-cols-3">
                {portfolio.map((item) => (
                  <div key={item.id} className="group relative">
                    <div className="aspect-square rounded-md overflow-hidden bg-muted">
                      <img 
                        src={item.imageUrl} 
                        alt={item.title} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-md flex items-end p-3">
                      <div>
                        <p className="text-white font-medium text-sm">{item.title}</p>
                        {item.description && (
                          <p className="text-white/70 text-xs line-clamp-2">{item.description}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {ratings && ratings.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ratings.map((rating) => (
                  <div key={rating.id} className="border-b last:border-0 pb-4 last:pb-0">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {rating.company?.fullName?.split(" ").map(n => n[0]).join("").toUpperCase() || "C"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-sm">{rating.company?.fullName || "Company"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < rating.rating ? "fill-chart-2 text-chart-2" : "text-muted-foreground"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {rating.comment && (
                      <p className="text-sm text-muted-foreground">{rating.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
