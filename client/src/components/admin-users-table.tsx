import { useMutation } from "@tanstack/react-query";
import { Ban, CheckCircle, Clock, MoreHorizontal, Shield, Building2, HardHat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";

interface AdminUsersTableProps {
  users: User[];
}

export function AdminUsersTable({ users }: AdminUsersTableProps) {
  const { toast } = useToast();

  const updateStatusMutation = useMutation({
    mutationFn: async ({ userId, status }: { userId: string; status: string }) => {
      return apiRequest("PATCH", `/api/admin/users/${userId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "User status updated" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const getRoleIcon = (role: string) => {
    if (role === "admin") return <Shield className="w-3 h-3" />;
    if (role === "worker") return <HardHat className="w-3 h-3" />;
    return <Building2 className="w-3 h-3" />;
  };

  const getStatusBadge = (status: string) => {
    if (status === "banned") {
      return <Badge variant="destructive"><Ban className="w-3 h-3 mr-1" />Banned</Badge>;
    }
    if (status === "suspended") {
      return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Suspended</Badge>;
    }
    return <Badge variant="outline" className="text-chart-3"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
  };

  if (users.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No users found</p>;
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => {
            const initials = user.fullName?.split(" ").map(n => n[0]).join("").toUpperCase() || "U";
            return (
              <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">{user.fullName}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="gap-1">
                    {getRoleIcon(user.role)}
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm">{user.city}, {user.state}</span>
                </TableCell>
                <TableCell>{getStatusBadge(user.status)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" data-testid={`button-user-actions-${user.id}`}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {user.status !== "active" && (
                        <DropdownMenuItem
                          onClick={() => updateStatusMutation.mutate({ userId: user.id, status: "active" })}
                          data-testid={`action-unban-${user.id}`}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Activate
                        </DropdownMenuItem>
                      )}
                      {user.status !== "suspended" && (
                        <DropdownMenuItem
                          onClick={() => updateStatusMutation.mutate({ userId: user.id, status: "suspended" })}
                          data-testid={`action-suspend-${user.id}`}
                        >
                          <Clock className="w-4 h-4 mr-2" />
                          Suspend
                        </DropdownMenuItem>
                      )}
                      {user.status !== "banned" && (
                        <DropdownMenuItem
                          onClick={() => updateStatusMutation.mutate({ userId: user.id, status: "banned" })}
                          className="text-destructive"
                          data-testid={`action-ban-${user.id}`}
                        >
                          <Ban className="w-4 h-4 mr-2" />
                          Ban
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
