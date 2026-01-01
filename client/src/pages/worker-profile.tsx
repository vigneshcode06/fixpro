import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { User, Review, Portfolio } from "@shared/schema";
import { LayoutShell } from "@/components/layout-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star, Briefcase, CheckCircle, MapPin, Mail, Phone, Calendar, Loader2 } from "lucide-react";

export default function WorkerProfile() {
  const { id } = useParams();
  const workerId = Number(id);

  const { data: worker } = useQuery<User>({
    queryKey: [`/api/users/${workerId}`],
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery<(Review & { company?: User })[]>({
    queryKey: [`/api/reviews/${workerId}`],
  });

  const { data: portfolios, isLoading: portfoliosLoading } = useQuery<Portfolio[]>({
    queryKey: [`/api/portfolios/${workerId}`],
  });

  if (!worker) {
    return (
      <LayoutShell>
        <div className="flex justify-center items-center h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </LayoutShell>
    );
  }

  const averageRating = reviews?.length 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "No ratings";

  return (
    <LayoutShell>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Instagram-style Header */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12 px-4">
          <Avatar className="h-32 w-32 md:h-40 md:w-40 border-2 border-background ring-2 ring-primary/10">
            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${worker.username}`} />
            <AvatarFallback className="text-4xl bg-primary/5">{worker.name[0]}</AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-4 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <h1 className="text-2xl font-bold">@{worker.username}</h1>
              <div className="flex gap-2 justify-center md:justify-start">
                <Badge variant="secondary" className="px-4">{worker.role}</Badge>
                {worker.isBanned && <Badge variant="destructive">Banned</Badge>}
              </div>
            </div>

            <div className="flex justify-center md:justify-start gap-8 py-2">
              <div className="text-center md:text-left">
                <span className="font-bold block text-lg">{worker.completedMissions || 0}</span>
                <span className="text-muted-foreground text-sm">works</span>
              </div>
              <div className="text-center md:text-left">
                <span className="font-bold block text-lg">{reviews?.length || 0}</span>
                <span className="text-muted-foreground text-sm">reviews</span>
              </div>
              <div className="text-center md:text-left">
                <span className="font-bold block text-lg text-primary">{averageRating}</span>
                <span className="text-muted-foreground text-sm">rating</span>
              </div>
            </div>

            <div className="space-y-1">
              <p className="font-bold text-lg">{worker.name}</p>
              <p className="text-muted-foreground whitespace-pre-wrap max-w-xl">
                {worker.bio || "Maintenance expert ready to help with your machinery issues."}
              </p>
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {worker.city}</span>
              <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {worker.experience || "N/A"}</span>
              {worker.specialties && worker.specialties.length > 0 && (
                <div className="flex gap-1.5">
                  {worker.specialties.map(s => (
                    <span key={s} className="text-primary font-medium">#{s.toLowerCase().replace(/\s+/g, '')}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border-t pt-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-8">
              {/* Portfolio Grid */}
              <div>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Briefcase className="w-5 h-5" /> Portfolio
                </h2>
                {portfolios && portfolios.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {portfolios.map(p => (
                      <Card key={p.id} className="overflow-hidden card-premium hover-elevate transition-all">
                        {p.images && p.images[0] && (
                          <img 
                            src={p.images[0]} 
                            alt={p.title} 
                            className="w-full h-48 object-cover"
                          />
                        )}
                        <CardContent className="p-4">
                          <h3 className="font-bold mb-1">{p.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="bg-muted/30 border-dashed">
                    <CardContent className="p-12 text-center text-muted-foreground">
                      No portfolio items added yet.
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* Sidebar with reviews */}
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Star className="w-5 h-5" /> Reviews
                </h2>
                <div className="space-y-4">
                  {reviews?.length ? (
                    reviews.map(r => (
                      <Card key={r.id} className="bg-muted/20 border-none shadow-none">
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`h-3 w-3 ${i < r.rating ? "fill-primary text-primary" : "text-muted"}`} 
                                />
                              ))}
                            </div>
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(r.createdAt!).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm italic text-foreground">"{r.comment}"</p>
                          {r.companyId && (
                            <p className="text-[10px] text-muted-foreground font-medium text-right">
                              — Verified Company Review
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card className="bg-muted/30 border-dashed">
                      <CardContent className="p-8 text-center text-muted-foreground text-sm">
                        No reviews yet.
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>

              {/* Contact Info (Only for authorized roles if needed, keeping simple for now) */}
              <Card className="bg-primary/5 border-none shadow-none">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider">Contact</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="w-4 h-4" />
                    <span className="truncate">{worker.username}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="w-4 h-4" />
                    <span>{worker.phone}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </LayoutShell>
  );
}
