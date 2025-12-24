import { Mission } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, AlertCircle, Briefcase } from "lucide-react";
import { format } from "date-fns";
import { StatusBadge } from "./status-badge";
import { Link } from "wouter";

interface MissionCardProps {
  mission: Mission;
  showActions?: boolean;
}

export function MissionCard({ mission, showActions = true }: MissionCardProps) {
  const isHighPriority = mission.priority === "High";

  return (
    <Card className={`industrial-card group transition-all duration-300 hover:shadow-md ${isHighPriority ? "border-l-4 border-l-destructive" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {isHighPriority && (
                <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-5">URGENT</Badge>
              )}
              <span className="text-xs font-mono text-muted-foreground">ID: #{mission.id.toString().padStart(4, '0')}</span>
            </div>
            <CardTitle className="text-lg font-bold leading-tight group-hover:text-primary transition-colors">
              {mission.title}
            </CardTitle>
          </div>
          <StatusBadge status={mission.status || "Pending"} />
        </div>
      </CardHeader>
      
      <CardContent className="pb-3 text-sm space-y-3">
        <p className="text-muted-foreground line-clamp-2">{mission.description}</p>
        
        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-primary" />
            <span>{mission.machineType}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span className="truncate">{mission.city} • {mission.pincode}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-primary" />
            <span>{mission.createdAt ? format(new Date(mission.createdAt), 'MMM d, yyyy') : 'N/A'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-primary" />
            <span>{mission.priority} Priority</span>
          </div>
        </div>
      </CardContent>

      {showActions && (
        <CardFooter className="pt-3 border-t border-border/50 bg-muted/10">
          <Link href={`/missions/${mission.id}`} className="w-full">
            <Button variant="outline" className="w-full h-8 text-xs font-medium uppercase tracking-wide hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all">
              View Details
            </Button>
          </Link>
        </CardFooter>
      )}
    </Card>
  );
}
