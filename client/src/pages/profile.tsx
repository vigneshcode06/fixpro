import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DashboardLayout } from "@/components/dashboard-layout";
import { MapPin, Mail, Phone, Star, CheckCircle2, Shield, Building2, HardHat } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const initials = user.fullName?.split(" ").map(n => n[0]).join("").toUpperCase() || "U";
  const avgRating = user.averageRating ? (user.averageRating / 10).toFixed(1) : null;

  const getRoleIcon = () => {
    if (user.role === "admin") return <Shield className="w-4 h-4" />;
    if (user.role === "worker") return <HardHat className="w-4 h-4" />;
    return <Building2 className="w-4 h-4" />;
  };

  const getRoleBadge = () => {
    if (user.role === "admin") {
      return <Badge variant="destructive" className="gap-1">{getRoleIcon()}Admin</Badge>;
    }
    if (user.role === "worker") {
      return <Badge variant="secondary" className="gap-1">{getRoleIcon()}Worker</Badge>;
    }
    return <Badge variant="outline" className="gap-1">{getRoleIcon()}Company</Badge>;
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">My Profile</h1>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-4">
                <div>
                  <h2 className="text-xl font-bold" data-testid="text-user-name">{user.fullName}</h2>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    {getRoleBadge()}
                    {user.role === "worker" && avgRating && (
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="w-4 h-4 fill-chart-2 text-chart-2" />
                        <span className="font-medium">{avgRating}</span>
                        <span className="text-muted-foreground">
                          ({user.totalRatings || 0} reviews)
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{user.phone}</span>
                  </div>
                </div>

                {user.role === "worker" && (
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {user.completedMissions || 0} Jobs Completed
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Address</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="space-y-1 text-sm">
                <p>{user.buildingStreet}</p>
                <p>{user.areaLocality}</p>
                <p>{user.city}, {user.district}</p>
                <p>{user.state} - {user.pincode}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
