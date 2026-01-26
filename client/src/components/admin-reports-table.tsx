import { useMutation } from "@tanstack/react-query";
import { Ban, CheckCircle, Clock, MoreHorizontal, Eye, XCircle } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Report } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface AdminReportsTableProps {
  reports: Report[];
}

export function AdminReportsTable({ reports }: AdminReportsTableProps) {
  const { toast } = useToast();

  const handleReportMutation = useMutation({
    mutationFn: async ({ reportId, action }: { reportId: string; action: string }) => {
      return apiRequest("POST", `/api/admin/reports/${reportId}/${action}`);
    },
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: `Report ${action === "dismiss" ? "dismissed" : "action taken"}` });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const getStatusBadge = (status: string) => {
    if (status === "resolved") {
      return <Badge variant="outline" className="text-chart-3"><CheckCircle className="w-3 h-3 mr-1" />Resolved</Badge>;
    }
    if (status === "dismissed") {
      return <Badge variant="outline"><XCircle className="w-3 h-3 mr-1" />Dismissed</Badge>;
    }
    return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
  };

  if (reports.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No reports found</p>;
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Reason</TableHead>
            <TableHead>Evidence</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reports.map((report) => (
            <TableRow key={report.id} data-testid={`row-report-${report.id}`}>
              <TableCell>
                <p className="text-sm line-clamp-2 max-w-xs">{report.reason}</p>
              </TableCell>
              <TableCell>
                {report.evidenceUrl ? (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Eye className="w-3 h-3 mr-1" />
                        View
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Evidence Image</DialogTitle>
                        <DialogDescription>
                          Submitted with this report
                        </DialogDescription>
                      </DialogHeader>
                      <img 
                        src={report.evidenceUrl} 
                        alt="Evidence" 
                        className="w-full rounded-md"
                      />
                    </DialogContent>
                  </Dialog>
                ) : (
                  <span className="text-sm text-muted-foreground">None</span>
                )}
              </TableCell>
              <TableCell>{getStatusBadge(report.status)}</TableCell>
              <TableCell>
                <span className="text-sm text-muted-foreground">
                  {report.createdAt
                    ? formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })
                    : "N/A"}
                </span>
              </TableCell>
              <TableCell className="text-right">
                {report.status === "pending" && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" data-testid={`button-report-actions-${report.id}`}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Take Action</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleReportMutation.mutate({ reportId: report.id, action: "ban" })}
                        className="text-destructive"
                      >
                        <Ban className="w-4 h-4 mr-2" />
                        Ban User
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleReportMutation.mutate({ reportId: report.id, action: "suspend" })}
                      >
                        <Clock className="w-4 h-4 mr-2" />
                        Suspend User
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleReportMutation.mutate({ reportId: report.id, action: "dismiss" })}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Dismiss Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
