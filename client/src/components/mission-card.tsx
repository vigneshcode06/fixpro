import { Clock, MapPin, Wrench, AlertTriangle, CheckCircle2, PlayCircle, UserCheck, Clock4 } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Mission, User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface MissionCardProps {
  mission: Mission;
  company?: User;
  worker?: User;
  onAccept?: () => void;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  onStart?: () => void;
  onComplete?: () => void;
  showActions?: boolean;
  actionType?: "worker" | "company" | "admin";
  isLoading?: boolean;
}

const priorityConfig = {
  low: { label: "Low", className: "bg-muted text-muted-foreground" },
  medium: { label: "Medium", className: "bg-chart-2/10 text-chart-2 border-chart-2/30" },
  high: { label: "High", className: "bg-destructive/10 text-destructive border-destructive/30" },
};

const statusConfig = {
  pending: { label: "Pending", icon: Clock4, className: "bg-muted text-muted-foreground" },
  worker_accepted: { label: "Worker Accepted", icon: UserCheck, className: "bg-chart-2/10 text-chart-2" },
  worker_approved: { label: "Approved", icon: CheckCircle2, className: "bg-chart-3/10 text-chart-3" },
  started: { label: "Work Undertaken", icon: PlayCircle, className: "bg-chart-1/10 text-chart-1" },
  completed: { label: "Completed", icon: CheckCircle2, className: "bg-chart-3/10 text-chart-3" },
};

export function MissionCard({
  mission,
  company,
  worker,
  onAccept,
  onView,
  onEdit,
  onDelete,
  onApprove,
  onReject,
  onStart,
  onComplete,
  showActions = true,
  actionType = "worker",
  isLoading = false,
}: MissionCardProps) {
  const priority = priorityConfig[mission.priority];
  const status = statusConfig[mission.status];
  const StatusIcon = status.icon;
  const imageUrl = mission.images?.[0];
  const additionalImages = (mission.images?.length || 0) - 1;

  return (
    <Card className="overflow-hidden hover-elevate" data-testid={`card-mission-${mission.id}`}>
      {imageUrl && (
        <div className="relative aspect-video bg-muted overflow-hidden">
          <img
            src={imageUrl}
            alt={mission.title}
            className="w-full h-full object-cover"
          />
          {additionalImages > 0 && (
            <Badge variant="secondary" className="absolute bottom-2 right-2">
              +{additionalImages} more
            </Badge>
          )}
          <Badge className={`absolute top-2 left-2 ${priority.className}`}>
            {mission.priority === "high" && <AlertTriangle className="w-3 h-3 mr-1" />}
            {priority.label}
          </Badge>
        </div>
      )}

      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-base line-clamp-2" data-testid="text-mission-title">
            {mission.title}
          </h3>
          <Badge variant="outline" className={status.className}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {status.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pb-3 space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {mission.description}
        </p>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Wrench className="w-3 h-3" />
            <span className="font-mono">{mission.machineType}</span>
          </div>
          <span className="text-border">|</span>
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            <span>{mission.city}, {mission.pincode}</span>
          </div>
        </div>

        {company && (
          <div className="text-xs text-muted-foreground">
            Posted by <span className="font-medium text-foreground">{company.fullName}</span>
          </div>
        )}

        {worker && (
          <div className="text-xs text-muted-foreground">
            Assigned to <span className="font-medium text-foreground">{worker.fullName}</span>
          </div>
        )}

        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>
            {mission.createdAt
              ? formatDistanceToNow(new Date(mission.createdAt), { addSuffix: true })
              : "Recently"}
          </span>
        </div>
      </CardContent>

      {showActions && (
        <CardFooter className="pt-0 flex flex-wrap gap-2">
          {onView && (
            <Button variant="outline" size="sm" onClick={onView} data-testid="button-view-mission">
              View Details
            </Button>
          )}

          {actionType === "worker" && mission.status === "pending" && onAccept && (
            <Button size="sm" onClick={onAccept} disabled={isLoading} data-testid="button-accept-mission">
              Accept Mission
            </Button>
          )}

          {actionType === "worker" && mission.status === "worker_approved" && onStart && (
            <Button size="sm" onClick={onStart} disabled={isLoading} data-testid="button-start-mission">
              Start Work
            </Button>
          )}

          {actionType === "worker" && mission.status === "started" && onComplete && (
            <Button size="sm" onClick={onComplete} disabled={isLoading} data-testid="button-complete-mission">
              Mark Complete
            </Button>
          )}

          {actionType === "company" && mission.status === "pending" && onEdit && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onEdit} data-testid="button-edit-mission">
                Edit Mission
              </Button>
              <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/10" onClick={onDelete} data-testid="button-delete-mission">
                Delete
              </Button>
            </div>
          )}

          {actionType === "company" && mission.status === "worker_accepted" && (
            <>
              {onApprove && (
                <Button size="sm" onClick={onApprove} disabled={isLoading} data-testid="button-approve-worker">
                  Approve Worker
                </Button>
              )}
              {onReject && (
                <Button variant="outline" size="sm" onClick={onReject} disabled={isLoading} data-testid="button-reject-worker">
                  Reject
                </Button>
              )}
            </>
          )}
          {actionType === "company" && mission.status === "started" && (
            <Button size="sm" onClick={onComplete} disabled={isLoading} data-testid="button-complete-mission">
              Mark Complete
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
