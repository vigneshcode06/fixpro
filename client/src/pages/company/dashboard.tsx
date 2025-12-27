import { useMissions } from "@/hooks/use-missions";
import { useUser } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Plus, Clock, CheckCircle2, Cog, AlertCircle, MapPin } from "lucide-react";
import { format } from "date-fns";

export default function CompanyDashboard() {
  const { data: user } = useUser();
  const { data: missions, isLoading } = useMissions();

  // Filter missions for this company
  const myMissions = missions?.filter(m => m.companyId === user?.id) || [];
  
  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
    accepted: "bg-blue-100 text-blue-800 border-blue-200",
    in_progress: "bg-indigo-100 text-indigo-800 border-indigo-200",
    completed: "bg-green-100 text-green-800 border-green-200",
    approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  };

  const priorityColors = {
    Low: "bg-slate-100 text-slate-600",
    Medium: "bg-orange-100 text-orange-700",
    High: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Mission Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage your repair requests and view status</p>
        </div>
        <Link href="/company/create-mission">
          <Button className="shadow-lg shadow-primary/20">
            <Plus className="mr-2 h-4 w-4" />
            New Mission
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Active Missions</CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {myMissions.filter(m => ["pending", "accepted", "in_progress"].includes(m.status)).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {myMissions.filter(m => m.status === "completed" || m.status === "approved").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Missions</CardTitle>
            <Cog className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myMissions.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Missions List */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Recent Missions</h2>
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-slate-100 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : myMissions.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="bg-slate-50 p-4 rounded-full mb-4">
                <AlertCircle className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-900">No missions yet</h3>
              <p className="text-slate-500 mb-4 max-w-sm">
                Create your first repair mission to get connected with skilled workers.
              </p>
              <Link href="/company/create-mission">
                <Button variant="outline">Create Mission</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {myMissions.map((mission) => (
              <Card key={mission.id} className="hover-card-effect overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  {/* Image Section */}
                  <div className="w-full md:w-48 h-32 md:h-auto bg-slate-100 flex-shrink-0">
                    {mission.images && mission.images[0] ? (
                      <img 
                        src={mission.images[0]} 
                        alt={mission.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <Cog className="h-8 w-8" />
                      </div>
                    )}
                  </div>

                  {/* Content Section */}
                  <div className="flex-1 p-6 flex flex-col justify-between">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className={`${statusColors[mission.status as keyof typeof statusColors]} capitalize`}>
                            {mission.status.replace("_", " ")}
                          </Badge>
                          <Badge variant="outline" className={priorityColors[mission.priority as keyof typeof priorityColors]}>
                            {mission.priority} Priority
                          </Badge>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">{mission.title}</h3>
                        <p className="text-slate-500 line-clamp-2 mt-1">{mission.description}</p>
                      </div>
                      <div className="text-sm text-slate-500 text-right">
                        {format(new Date(mission.createdAt!), 'MMM d, yyyy')}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <MapPin className="h-4 w-4" />
                        {mission.city}, {mission.district}
                      </div>
                      <Link href={`/missions/${mission.id}`}>
                        <Button variant="ghost" size="sm">View Details</Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
