import { useAuth } from "@/hooks/use-auth";
import { useMissions } from "@/hooks/use-missions";
import { MissionCard } from "@/components/mission-card";
import { MapPin, Filter } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function WorkerDashboard() {
  const { user } = useAuth();
  
  // Fetch missions in user's city/pincode that are Pending or Accepted by others (but realistically just available ones)
  // For MVP, we fetch all and filter client side or backend filters
  const { data: missions, isLoading } = useMissions({ city: user?.city || undefined });

  // Filter available jobs: Not assigned to anyone yet
  const availableMissions = missions?.filter(m => m.status === "Pending" && !m.workerId) || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Find Work</h1>
        <p className="text-muted-foreground mt-1 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          Showing opportunities near <span className="font-bold text-foreground">{user?.city}, {user?.state}</span>
        </p>
      </div>

      <Tabs defaultValue="available" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="available">Available Jobs</TabsTrigger>
          <TabsTrigger value="nearby">Nearby (Same Pincode)</TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="mt-0">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 w-full rounded-sm" />)}
            </div>
          ) : availableMissions.length === 0 ? (
            <div className="text-center py-20 bg-muted/20 border border-dashed border-border rounded-sm">
              <h3 className="text-lg font-bold mb-2">No Available Jobs</h3>
              <p className="text-muted-foreground">Check back later for new repair requests in your area.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableMissions.map((mission) => (
                <MissionCard key={mission.id} mission={mission} />
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="nearby">
          <div className="text-center py-10 text-muted-foreground">
            Filter by pincode {user?.pincode} feature coming soon.
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
