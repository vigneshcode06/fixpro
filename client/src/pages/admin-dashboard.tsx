import { LayoutShell } from "@/components/layout-shell";
import { useAdminStats, useReports } from "@/hooks/use-admin";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Loader2, ShieldBan, ShieldCheck, Users, AlertTriangle, 
  CheckCircle, UserX, UserCheck, Mail, Phone, MapPin, KeyRound 
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useQuery, useMutation } from "@tanstack/react-query";
import { User } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { reports, isLoading: reportsLoading, resolveReport } = useReports();
  const { toast } = useToast();
  const [passwordTarget, setPasswordTarget] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const { data: users, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const toggleBanMutation = useMutation({
    mutationFn: async ({ userId, isBanned }: { userId: number, isBanned: boolean }) => {
      const res = await apiRequest("PATCH", `/api/users/${userId}`, { isBanned });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "Success", description: "User status updated" });
    }
  });

  const changePasswordMutation = useMutation({
    mutationFn: async ({ userId, password }: { userId: number, password: string }) => {
      const res = await apiRequest("PATCH", `/api/users/${userId}`, { password });
      return res.json();
    },
    onSuccess: () => {
      setPasswordTarget(null);
      setNewPassword("");
      toast({ title: "Success", description: "Password updated successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to update password" });
    }
  });

  const chartData = [
    { name: 'Users', value: stats?.totalUsers || 0 },
    { name: 'Workers', value: stats?.totalWorkers || 0 },
    { name: 'Missions', value: stats?.totalMissions || 0 },
    { name: 'Completed', value: stats?.completedMissions || 0 },
  ];

  return (
    <LayoutShell>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage users, monitor activity, and resolve reports.</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-background border">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {statsLoading ? (
            <Loader2 className="w-8 h-8 animate-spin mx-auto" />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard title="Total Users" value={stats?.totalUsers} icon={Users} color="text-blue-500" />
                <StatsCard title="Active Missions" value={stats?.totalMissions} icon={AlertTriangle} color="text-orange-500" />
                <StatsCard title="Completed" value={stats?.completedMissions} icon={CheckCircle} color="text-green-500" />
                <StatsCard title="Pending Reports" value={stats?.pendingReports} icon={ShieldBan} color="text-red-500" />
              </div>

              <Card className="card-premium">
                <CardHeader>
                  <CardTitle>Platform Activity</CardTitle>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="users">
          <Card className="card-premium">
            <CardHeader>
              <CardTitle>All Users</CardTitle>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <Loader2 className="w-8 h-8 animate-spin mx-auto" />
              ) : (
                <div className="space-y-4">
                  {users?.map((u) => (
                    <div key={u.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-secondary/20 border border-border gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{u.name}</span>
                            <Badge variant="secondary" className="text-[10px] uppercase">{u.role}</Badge>
                            {u.isBanned && <Badge variant="destructive" className="text-[10px]">BANNED</Badge>}
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Mail className="w-3 h-3" /> {u.username}
                            </span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Phone className="w-3 h-3" /> {u.phone}
                            </span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {u.city}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Dialog open={passwordTarget?.id === u.id} onOpenChange={(open) => !open && setPasswordTarget(null)}>
                          <DialogTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-9 gap-2"
                              onClick={() => setPasswordTarget(u)}
                            >
                              <KeyRound className="w-4 h-4" />
                              Reset Pass
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Reset Password for {u.name}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <Label>New Password</Label>
                                <Input 
                                  type="password" 
                                  value={newPassword}
                                  onChange={(e) => setNewPassword(e.target.value)}
                                  placeholder="Enter new password"
                                />
                              </div>
                              <Button 
                                className="w-full" 
                                onClick={() => changePasswordMutation.mutate({ userId: u.id, password: newPassword })}
                                disabled={changePasswordMutation.isPending || !newPassword}
                              >
                                {changePasswordMutation.isPending ? "Updating..." : "Update Password"}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant={u.isBanned ? "outline" : "destructive"}
                          size="sm"
                          className="h-9 gap-2"
                          onClick={() => toggleBanMutation.mutate({ userId: u.id, isBanned: !u.isBanned })}
                          disabled={toggleBanMutation.isPending}
                        >
                          {u.isBanned ? (
                            <><UserCheck className="w-4 h-4" /> Unban</>
                          ) : (
                            <><UserX className="w-4 h-4" /> Ban User</>
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <Card className="card-premium">
            <CardHeader>
              <CardTitle>Security Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reportsLoading ? (
                  <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                ) : reports?.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No pending reports.</p>
                ) : (
                  reports?.map((report) => (
                    <div key={report.id} className="p-4 rounded-xl bg-secondary/30 border border-border">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-sm">Report #{report.id}</span>
                        <span className="text-xs text-muted-foreground">{new Date(report.createdAt!).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm mb-3">"{report.reason}"</p>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="destructive" 
                          className="w-full h-8 text-xs"
                          onClick={() => resolveReport.mutate({ id: report.id, action: 'ban' })}
                        >
                          Ban User
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="w-full h-8 text-xs"
                          onClick={() => resolveReport.mutate({ id: report.id, action: 'none' })}
                        >
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </LayoutShell>
  );
}

function StatsCard({ title, value, icon: Icon, color }: any) {
  return (
    <Card className="p-6 flex items-center gap-4 card-premium">
      <div className={`w-12 h-12 rounded-full bg-secondary flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <h3 className="text-2xl font-bold font-display">{value || 0}</h3>
      </div>
    </Card>
  );
}
