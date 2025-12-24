import { useAuth } from "@/hooks/use-auth";
import { useMissions } from "@/hooks/use-missions";
import { MissionCard } from "@/components/mission-card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Search } from "lucide-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function CompanyDashboard() {
  const { user } = useAuth();
  const { data: missions, isLoading } = useMissions({ role: "company" });
  const [searchTerm, setSearchTerm] = useState("");

  const myMissions = missions?.filter(m => m.companyId === user?.id) || [];
  const filteredMissions = myMissions.filter(m => 
    m.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Mission Control</h1>
          <p className="text-muted-foreground mt-1">Manage your active machine repair requests.</p>
        </div>
        <Link href="/missions/new">
          <Button className="btn-primary-industrial gap-2">
            <PlusCircle className="h-4 w-4" /> Create New Mission
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border p-4 rounded-sm flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search missions..." 
            className="pl-9" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-sm text-muted-foreground ml-auto font-mono">
          Showing {filteredMissions.length} Missions
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 w-full rounded-sm" />)}
        </div>
      ) : filteredMissions.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 border border-dashed border-border rounded-sm">
          <h3 className="text-lg font-bold mb-2">No Active Missions</h3>
          <p className="text-muted-foreground mb-6">You haven't posted any repair requests yet.</p>
          <Link href="/missions/new">
            <Button variant="outline">Create Your First Mission</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMissions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} />
          ))}
        </div>
      )}
    </div>
  );
}
