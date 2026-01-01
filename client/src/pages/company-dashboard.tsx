import { useState, useEffect } from "react";
import { LayoutShell } from "@/components/layout-shell";
import { Link } from "wouter";
import { useApplications, useMissionActions, useMissions } from "@/hooks/use-missions";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMissionSchema, type Mission, type User, type MissionApplication } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Plus, MapPin, CheckCircle2, XCircle, Users, Star, ShieldAlert 
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function CompanyDashboard() {
  const { user } = useAuth();
  const { missions, isLoading, createMission, updateMission } = useMissions();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingMission, setEditingMission] = useState<Mission | null>(null);
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertMissionSchema),
    defaultValues: {
      companyId: user?.id,
      title: "",
      description: "",
      machineType: "",
      priority: "Medium" as any,
      city: user?.city || "",
      pincode: user?.pincode || "",
      status: "open" as any,
      images: ["", "", "", ""],
    }
  });

  useEffect(() => {
    if (editingMission) {
      form.reset({
        companyId: editingMission.companyId,
        title: editingMission.title,
        description: editingMission.description,
        machineType: editingMission.machineType,
        priority: editingMission.priority as any,
        city: editingMission.city,
        pincode: editingMission.pincode,
        status: editingMission.status as any,
        images: (editingMission.images as string[]) || ["", "", "", ""],
      });
    } else if (user) {
      form.reset({
        companyId: user.id,
        title: "",
        description: "",
        machineType: "",
        priority: "Medium" as any,
        city: user.city || "",
        pincode: user.pincode || "",
        status: "open" as any,
        images: ["", "", "", ""],
      });
    }
  }, [editingMission, form, user]);

  const deleteMissionMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/missions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions"] });
      toast({ title: "Success", description: "Mission deleted" });
    }
  });

  const onSubmit = (data: any) => {
    if (editingMission) {
      updateMission.mutate({ id: editingMission.id, ...data }, {
        onSuccess: () => {
          setEditingMission(null);
          toast({ title: "Success", description: "Mission updated" });
        }
      });
    } else {
      createMission.mutate(data, {
        onSuccess: () => setCreateOpen(false)
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit
        alert("Image size should be less than 1MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const currentImages = form.getValues("images") || ["", "", "", ""];
        currentImages[index] = base64String;
        form.setValue("images", currentImages);
      };
      reader.readAsDataURL(file);
    }
  };

  const myMissions = missions?.filter(m => m.companyId === user?.id) || [];

  return (
    <LayoutShell>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Mission Control</h1>
          <p className="text-muted-foreground mt-1">Manage your maintenance requests and hire experts.</p>
        </div>
        <Dialog 
          open={createOpen || !!editingMission} 
          onOpenChange={(open) => {
            if (!open) {
              setCreateOpen(false);
              setEditingMission(null);
              form.reset();
            } else if (!editingMission) {
              setCreateOpen(true);
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="btn-accent" onClick={() => {
              setEditingMission(null);
              setCreateOpen(true);
            }}>
              <Plus className="w-5 h-5" />
              New Mission
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingMission ? "Edit Mission" : "Create New Mission"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mission Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Hydraulic Pump Failure" {...field} className="input-modern" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="machineType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Machine Type</FormLabel>
                        <FormControl>
                          <Input placeholder="CNC Lathe" {...field} className="input-modern" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="input-modern">
                              <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Low">Low</SelectItem>
                            <SelectItem value="Medium">Medium</SelectItem>
                            <SelectItem value="High">High</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Problem Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe the issue in detail..." {...field} className="input-modern min-h-[100px]" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input {...field} className="input-modern" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="pincode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pincode</FormLabel>
                        <FormControl>
                          <Input {...field} className="input-modern" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {!editingMission && (
                  <div className="space-y-2">
                    <FormLabel>Machine Photos (up to 4)</FormLabel>
                    <div className="grid grid-cols-2 gap-4">
                      {[0, 1, 2, 3].map((index) => (
                        <div key={index} className="space-y-2">
                          <div 
                            className="w-full h-32 border-2 border-dashed rounded-lg flex items-center justify-center bg-muted/50 cursor-pointer hover:bg-muted transition-colors overflow-hidden relative"
                            onClick={() => document.getElementById(`file-upload-${index}`)?.click()}
                          >
                            {form.watch(`images.${index}`) ? (
                              <img 
                                src={form.watch(`images.${index}`)} 
                                alt="Preview" 
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="text-center p-2">
                                <Plus className="w-6 h-6 mx-auto mb-1 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">Add Photo</span>
                              </div>
                            )}
                          </div>
                          <input
                            id={`file-upload-${index}`}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleFileChange(e, index)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Button type="submit" className="w-full btn-primary" disabled={createMission.isPending || updateMission.isPending}>
                  {createMission.isPending || updateMission.isPending ? "Processing..." : (editingMission ? "Update Mission" : "Publish Mission")}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : myMissions.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <Plus className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No missions yet</h3>
          <p className="text-muted-foreground max-w-sm mx-auto">Create your first mission to start finding skilled workers for your machinery.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {myMissions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} onEdit={() => setEditingMission(mission)} onDelete={() => deleteMissionMutation.mutate(mission.id)} isDeleting={deleteMissionMutation.isPending} />
          ))}
        </div>
      )}
    </LayoutShell>
  );
}

function ApplicantItem({ app, missionId }: { app: MissionApplication, missionId: number }) {
  const { data: worker } = useQuery<User>({
    queryKey: [`/api/users/${app.workerId}`],
  });
  const { approveWorker } = useMissionActions();
  const { user } = useAuth();

  return (
    <div className="bg-card p-4 rounded-xl border flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${worker?.username}`} />
          <AvatarFallback>{worker?.name?.[0]?.toUpperCase() || "?"}</AvatarFallback>
        </Avatar>
        <div>
          <Link href={`/worker/${app.workerId}`} className="font-bold hover:underline">
            {worker?.name || worker?.username || `Worker #${app.workerId}`}
          </Link>
          <p className="text-xs text-muted-foreground">Applied {new Date(app.createdAt!).toLocaleDateString()}</p>
        </div>
      </div>
      <div className="flex gap-2">
        {app.status === 'approved' && (
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Star className="w-4 h-4 mr-1" />
                Review
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Rate & Review Worker</DialogTitle>
              </DialogHeader>
              <ReviewForm 
                missionId={missionId} 
                workerId={app.workerId} 
                companyId={user!.id}
                onSuccess={() => {}} 
              />
            </DialogContent>
          </Dialog>
        )}
        {app.status === 'pending' && (
          <Button 
            size="sm" 
            className="bg-green-600 hover:bg-green-700 text-white"
            onClick={() => approveWorker.mutate({ missionId, workerId: app.workerId })}
            disabled={approveWorker.isPending}
          >
            <CheckCircle2 className="w-4 h-4 mr-1" />
            Approve
          </Button>
        )}
      </div>
    </div>
  );
}

function MissionCard({ mission, onEdit, onDelete, isDeleting }: { mission: Mission, onEdit: () => void, onDelete: () => void, isDeleting: boolean }) {
  const { data: applications } = useApplications(mission.id);
  const [showApplications, setShowApplications] = useState(false);
  const { updateMission } = useMissions();
  const { toast } = useToast();

  const { data: assignedWorker } = useQuery<User>({
    queryKey: [`/api/users/${mission.workerId}`],
    enabled: !!mission.workerId
  });

  const activeApplications = applications?.filter(app => app.status === 'pending' || app.status === 'approved') || [];

  const handleStatusChange = (newStatus: string) => {
    updateMission.mutate({ 
      id: mission.id, 
      status: newStatus as any 
    } as any, {
      onSuccess: () => toast({ title: "Success", description: "Mission status updated" })
    });
  };

  return (
    <Card className="card-premium overflow-hidden group">
      {mission.images && mission.images.length > 0 && (
        <div className="flex gap-2 p-4 pb-0 overflow-x-auto no-scrollbar">
          {mission.images.map((url, i) => (
            <img 
              key={i} 
              src={url} 
              alt={`Machine issue ${i + 1}`} 
              className="w-32 h-24 object-cover rounded-lg border border-border flex-shrink-0"
            />
          ))}
        </div>
      )}
      <div className="flex flex-col md:flex-row gap-6 p-6">
        <div className="flex-1">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-bold">{mission.title}</h3>
                <Badge variant={
                  mission.priority === 'High' ? 'destructive' : 
                  mission.priority === 'Medium' ? 'default' : 'secondary'
                }>
                  {mission.priority} Priority
                </Badge>
                <div className="flex items-center gap-2">
                  <Select 
                    defaultValue={mission.status} 
                    onValueChange={handleStatusChange}
                    disabled={updateMission.isPending}
                  >
                    <SelectTrigger className="h-8 w-[140px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  {mission.workerId && assignedWorker && (
                    <Badge variant="outline" className="capitalize">
                      Taken by {assignedWorker.name || assignedWorker.username}
                    </Badge>
                  )}
                </div>
              </div>
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <MapPin className="w-4 h-4" /> {mission.city} • {mission.pincode}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex gap-2">
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                  onClick={onEdit}
                >
                  <ShieldAlert className="w-4 h-4" />
                </Button>
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => {
                    if (confirm("Are you sure you want to delete this mission?")) {
                      onDelete();
                    }
                  }}
                  disabled={isDeleting}
                >
                  <XCircle className="w-4 h-4" />
                </Button>
              </div>
              {mission.status === 'open' && (
                 <Badge className="bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer">
                   <Users className="w-3 h-3 mr-1" />
                   {applications?.length || 0} Applications
                 </Badge>
              )}
            </div>
          </div>
          
          <p className="text-muted-foreground mb-4 line-clamp-2">{mission.description}</p>
          
          <div className="flex items-center justify-between mt-auto">
            <div className="text-sm font-medium text-primary bg-primary/5 px-3 py-1 rounded-md">
              Machine: {mission.machineType}
            </div>
            
            {mission.status === 'open' && (applications?.length || 0) > 0 && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowApplications(!showApplications)}
              >
                {showApplications ? 'Hide Applicants' : 'View Applicants'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {showApplications && (
        <div className="bg-muted/30 border-t border-border p-6 animate-in slide-in-from-top-2">
          <h4 className="font-semibold mb-4">Applications</h4>
          <div className="grid gap-4">
            {activeApplications.map((app) => (
              <ApplicantItem key={app.id} app={app} missionId={mission.id} />
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

function ReviewForm({ missionId, workerId, companyId, onSuccess }: { 
  missionId: number, 
  workerId: number, 
  companyId: number,
  onSuccess: () => void 
}) {
  const { createReview } = useMissionActions();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createReview.mutate({
      missionId,
      workerId,
      companyId,
      rating,
      comment
    }, {
      onSuccess: () => onSuccess()
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex justify-center gap-2">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star
            key={s}
            className={`w-8 h-8 cursor-pointer ${s <= rating ? "fill-primary text-primary" : "text-muted"}`}
            onClick={() => setRating(s)}
          />
        ))}
      </div>
      <Textarea
        placeholder="Write your review here..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="input-modern"
      />
      <Button type="submit" className="w-full btn-primary" disabled={createReview.isPending}>
        {createReview.isPending ? "Submitting..." : "Submit Review"}
      </Button>
    </form>
  );
}
