import { useAuth } from "@/hooks/use-auth";
import { useUsers, useUpdateUser } from "@/hooks/use-users";
import { useReports, useResolveReport } from "@/hooks/use-reports";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield, UserX, UserCheck, AlertOctagon } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { data: users, isLoading: usersLoading } = useUsers();
  const { data: reports, isLoading: reportsLoading } = useReports();
  const { mutate: updateUser } = useUpdateUser();
  const { mutate: resolveReport } = useResolveReport();

  if (user?.role !== "admin") return <div>Access Denied</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
          <Shield className="h-8 w-8 text-destructive" /> Admin Console
        </h1>
        <p className="text-muted-foreground mt-1">System monitoring and user management.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard title="Total Users" value={users?.length || 0} />
        <StatsCard title="Active Missions" value="--" />
        <StatsCard title="Pending Reports" value={reports?.filter(r => r.status === "Pending").length || 0} isAlert />
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="reports">Reports & Disputes</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Registered Users</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users?.map(u => (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="font-medium">{u.fullName}</div>
                        <div className="text-xs text-muted-foreground">{u.username}</div>
                      </TableCell>
                      <TableCell className="capitalize">{u.role}</TableCell>
                      <TableCell>
                        {u.isBanned ? <Badge variant="destructive">Banned</Badge> : <Badge variant="outline">Active</Badge>}
                      </TableCell>
                      <TableCell>
                        {u.isBanned ? (
                          <Button size="sm" variant="outline" onClick={() => updateUser({ id: u.id, updates: { isBanned: false } })}>
                            <UserCheck className="h-4 w-4 mr-1" /> Unban
                          </Button>
                        ) : (
                          <Button size="sm" variant="destructive" onClick={() => updateUser({ id: u.id, updates: { isBanned: true } })}>
                            <UserX className="h-4 w-4 mr-1" /> Ban
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
           <Card>
            <CardHeader>
              <CardTitle>User Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports?.map(report => (
                    <TableRow key={report.id}>
                      <TableCell>#{report.id}</TableCell>
                      <TableCell>{report.reason}</TableCell>
                      <TableCell><StatusBadgeSmall status={report.status} /></TableCell>
                      <TableCell className="space-x-2">
                        {report.status === "Pending" && (
                          <>
                            <Button size="sm" onClick={() => resolveReport({ id: report.id, status: "Resolved" })}>Resolve</Button>
                            <Button size="sm" variant="outline" onClick={() => resolveReport({ id: report.id, status: "Dismissed" })}>Dismiss</Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {!reports?.length && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No reports found</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatsCard({ title, value, isAlert }: { title: string, value: string | number, isAlert?: boolean }) {
  return (
    <Card className={isAlert ? "border-destructive/50 bg-destructive/5" : ""}>
      <CardContent className="p-6">
        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
        <p className={`text-3xl font-display font-bold mt-2 ${isAlert ? "text-destructive" : "text-foreground"}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

function StatusBadgeSmall({ status }: { status: string | null }) {
  if (status === "Resolved") return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20">Resolved</Badge>;
  if (status === "Dismissed") return <Badge variant="secondary">Dismissed</Badge>;
  return <Badge variant="outline" className="animate-pulse">Pending</Badge>;
}
