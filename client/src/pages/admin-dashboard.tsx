import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Users, ClipboardList, AlertTriangle, CheckCircle2, Building2, HardHat, Ban } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardLayout } from "@/components/dashboard-layout";
import { StatsCard } from "@/components/stats-card";
import { AdminUsersTable } from "@/components/admin-users-table";
import { AdminMissionsTable } from "@/components/admin-missions-table";
import { AdminReportsTable } from "@/components/admin-reports-table";
import type { User, Mission, Report } from "@shared/schema";

interface AdminStats {
  totalUsers: number;
  totalCompanies: number;
  totalWorkers: number;
  totalMissions: number;
  pendingMissions: number;
  completedMissions: number;
  pendingReports: number;
  bannedUsers: number;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();

  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    refetchInterval: 5000,
  });

  const { data: users, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    refetchInterval: 5000,
  });

  const { data: missions, isLoading: missionsLoading } = useQuery<Mission[]>({
    queryKey: ["/api/admin/missions"],
    refetchInterval: 5000,
  });

  const { data: reports, isLoading: reportsLoading } = useQuery<Report[]>({
    queryKey: ["/api/admin/reports"],
    refetchInterval: 5000,
  });

  const pendingReports = reports?.filter((r) => r.status === "pending") || [];

  const statCards = [
    { title: "Total Users", value: stats?.totalUsers || 0, icon: Users },
    { title: "Companies", value: stats?.totalCompanies || 0, icon: Building2 },
    { title: "Workers", value: stats?.totalWorkers || 0, icon: HardHat },
    { title: "Total Missions", value: stats?.totalMissions || 0, icon: ClipboardList },
    { title: "Completed", value: stats?.completedMissions || 0, icon: CheckCircle2 },
    { title: "Pending Reports", value: stats?.pendingReports || 0, icon: AlertTriangle },
    { title: "Banned Users", value: stats?.bannedUsers || 0, icon: Ban },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users, missions, and reports</p>
        </div>

        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {statsLoading
            ? Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-lg" />
              ))
            : statCards.map((stat) => (
                <StatsCard key={stat.title} {...stat} />
              ))}
        </div>

        <Tabs defaultValue="users" className="space-y-4">
          <TabsList>
            <TabsTrigger value="users" data-testid="tab-users">
              Users ({users?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="missions" data-testid="tab-missions">
              Missions ({missions?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="reports" data-testid="tab-reports">
              Reports ({pendingReports.length} pending)
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>All Users</CardTitle>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : (
                  <AdminUsersTable users={users || []} />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="missions">
            <Card>
              <CardHeader>
                <CardTitle>All Missions</CardTitle>
              </CardHeader>
              <CardContent>
                {missionsLoading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : (
                  <AdminMissionsTable 
                    missions={missions || []} 
                    onViewMission={(id) => setLocation(`/missions/${id}`)} 
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>User Reports</CardTitle>
              </CardHeader>
              <CardContent>
                {reportsLoading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : (
                  <AdminReportsTable reports={reports || []} />
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
