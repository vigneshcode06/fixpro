import { useMutation } from "@tanstack/react-query";
import { Eye, Trash2, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import type { Mission } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface AdminMissionsTableProps {
  missions: Mission[];
  onViewMission: (id: string) => void;
}

const statusColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  worker_accepted: "bg-chart-2/10 text-chart-2",
  worker_approved: "bg-chart-3/10 text-chart-3",
  started: "bg-chart-1/10 text-chart-1",
  completed: "bg-chart-3/10 text-chart-3",
};

const priorityColors: Record<string, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-chart-2/10 text-chart-2",
  high: "bg-destructive/10 text-destructive",
};

export function AdminMissionsTable({ missions, onViewMission }: AdminMissionsTableProps) {
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: async (missionId: string) => {
      return apiRequest("DELETE", `/api/admin/missions/${missionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/missions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "Mission deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (missions.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No missions found</p>;
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Mission</TableHead>
            <TableHead>Machine Type</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {missions.map((mission) => (
            <TableRow key={mission.id} data-testid={`row-mission-${mission.id}`}>
              <TableCell>
                <p className="font-medium text-sm line-clamp-1">{mission.title}</p>
              </TableCell>
              <TableCell>
                <span className="text-sm font-mono">{mission.machineType}</span>
              </TableCell>
              <TableCell>
                <Badge className={priorityColors[mission.priority]}>
                  {mission.priority}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge className={statusColors[mission.status]}>
                  {mission.status.replace(/_/g, " ")}
                </Badge>
              </TableCell>
              <TableCell>
                <span className="text-sm">{mission.city}</span>
              </TableCell>
              <TableCell>
                <span className="text-sm text-muted-foreground">
                  {mission.createdAt
                    ? formatDistanceToNow(new Date(mission.createdAt), { addSuffix: true })
                    : "N/A"}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" data-testid={`button-mission-actions-${mission.id}`}>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => onViewMission(mission.id)}>
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => deleteMutation.mutate(mission.id)}
                      className="text-destructive"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
