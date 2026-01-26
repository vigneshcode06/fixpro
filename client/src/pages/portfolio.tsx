import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Upload, X, Loader2, Image as ImageIcon, Edit2, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth-context";
import { Badge } from "@/components/ui/badge";
import type { Portfolio } from "@shared/schema";

export default function PortfolioPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Portfolio | null>(null);
  const [viewingItem, setViewingItem] = useState<Portfolio | null>(null);
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const { data: portfolio, isLoading } = useQuery<Portfolio[]>({
    queryKey: ["/api/portfolio"],
    enabled: !!user,
  });

  const addPortfolioMutation = useMutation({
    mutationFn: async () => {
      const payload = { title, description, imageUrl };
      if (editingItem) {
        return apiRequest("PATCH", `/api/portfolio/${editingItem.id}`, payload);
      }
      return apiRequest("POST", "/api/portfolio", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      setDialogOpen(false);
      resetForm();
      toast({ title: editingItem ? "Portfolio item updated!" : "Portfolio item added!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deletePortfolioMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/portfolio/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      toast({ title: "Portfolio item removed" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setImageUrl("");
    setEditingItem(null);
  };

  const handleEdit = (item: Portfolio) => {
    setEditingItem(item);
    setTitle(item.title);
    setDescription(item.description || "");
    setImageUrl(item.imageUrl);
    setDialogOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("images", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!res.ok) throw new Error("Upload failed");

      const { urls } = await res.json();
      setImageUrl(urls[0]);
    } catch (error) {
      toast({ title: "Upload failed", description: "Please try again", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl) {
      toast({ title: "Missing fields", description: "Title and image are required", variant: "destructive" });
      return;
    }
    addPortfolioMutation.mutate();
  };

  const isCompany = user?.role === "company";

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">
              {isCompany ? "Worker Portfolios" : "My Professional Portfolio"}
            </h1>
            <p className="text-muted-foreground text-lg">
              {isCompany 
                ? "Browse completed works from our verified experts" 
                : "Manage and showcase your expertise to attract high-value missions"}
            </p>
          </div>
          {!isCompany && (
            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button size="lg" className="gap-2 shadow-sm" data-testid="button-add-portfolio">
                  <Plus className="w-5 h-5" />
                  Add Achievement
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>{editingItem ? "Edit Portfolio Item" : "Add New Achievement"}</DialogTitle>
                  <DialogDescription>
                    Provide high-quality images and a detailed description of your work.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6 py-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Visual Evidence</label>
                      {imageUrl ? (
                        <div className="relative aspect-video rounded-xl overflow-hidden border bg-muted group">
                          <img src={imageUrl} alt="Upload" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="gap-2"
                              onClick={() => setImageUrl("")}
                            >
                              <X className="h-4 w-4" />
                              Remove Photo
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <label className="aspect-video rounded-xl border-2 border-dashed border-muted-foreground/20 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-muted/50 hover:border-primary/50 transition-all group">
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageUpload}
                            disabled={isUploading}
                            data-testid="input-portfolio-image"
                          />
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Upload className="h-6 w-6 text-primary" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-medium">Click to upload photo</p>
                            <p className="text-xs text-muted-foreground">PNG, JPG or WebP (max. 5MB)</p>
                          </div>
                          {isUploading && (
                            <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-xl">
                              <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                          )}
                        </label>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Achievement Title</label>
                      <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Critical Spindle Replacement - CNC Matrix X5"
                        className="h-11"
                        data-testid="input-portfolio-title"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Description & Methodology</label>
                      <Textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe the technical challenges and how you resolved them..."
                        className="min-h-[120px] resize-none"
                        data-testid="input-portfolio-description"
                      />
                    </div>
                  </div>

                  <DialogFooter className="gap-2">
                    <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button
                      type="submit"
                      className="min-w-[120px]"
                      disabled={addPortfolioMutation.isPending || !imageUrl || !title.trim()}
                      data-testid="button-submit-portfolio"
                    >
                      {addPortfolioMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {editingItem ? "Save Changes" : "Publish Achievement"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="overflow-hidden border-none shadow-sm">
                <Skeleton className="aspect-[4/3] w-full" />
                <CardContent className="p-4 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : portfolio?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 bg-muted/20 rounded-2xl border-2 border-dashed">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <ImageIcon className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-2xl font-bold mb-2">No achievements recorded</h3>
            <p className="text-muted-foreground text-center mb-8 max-w-md">
              {isCompany 
                ? "There are currently no worker portfolios available to browse." 
                : "Your professional portfolio is currently empty. Start adding your successful repairs to build credibility."}
            </p>
            {!isCompany && (
              <Button size="lg" onClick={() => setDialogOpen(true)} className="gap-2 shadow-lg" data-testid="button-add-first-portfolio">
                <Plus className="w-5 h-5" />
                Create First Entry
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {portfolio?.map((item) => (
              <Card key={item.id} className="group overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 flex flex-col" data-testid={`portfolio-item-${item.id}`}>
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {!isCompany && (
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-8 w-8 shadow-md"
                        onClick={() => handleEdit(item)}
                        data-testid={`button-edit-portfolio-${item.id}`}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="h-8 w-8 shadow-md"
                        onClick={() => {
                          if (confirm("Permanently remove this achievement from your portfolio?")) {
                            deletePortfolioMutation.mutate(item.id);
                          }
                        }}
                        data-testid={`button-delete-portfolio-${item.id}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                  <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full bg-white/10 border-white/20 text-white hover:bg-white/20"
                      onClick={() => setViewingItem(item)}
                      data-testid={`button-view-portfolio-${item.id}`}
                    >
                      <ExternalLink className="w-3 h-3 mr-2" />
                      View Full Details
                    </Button>
                  </div>
                </div>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-lg line-clamp-1 group-hover:text-primary transition-colors">{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 flex-1">
                  <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
                    {item.description || "No technical description provided for this achievement."}
                  </p>
                </CardContent>
                <CardFooter className="p-4 pt-0 border-t mt-auto flex justify-between items-center bg-muted/10">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Verification Confirmed</span>
                  <Badge variant="outline" className="text-[10px] px-1.5 h-5 bg-background">Success</Badge>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!viewingItem} onOpenChange={(open) => !open && setViewingItem(null)}>
        <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden border-none shadow-2xl">
          {viewingItem && (
            <div className="flex flex-col">
              <div className="relative aspect-video w-full overflow-hidden">
                <img 
                  src={viewingItem.imageUrl} 
                  alt={viewingItem.title} 
                  className="w-full h-full object-cover"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 h-8 w-8 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-sm"
                  onClick={() => setViewingItem(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="p-6 space-y-4 bg-background">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-bold tracking-tight">{viewingItem.title}</h2>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                        Verified Repair
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Completed on {new Date(viewingItem.createdAt!).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Technical Description & Methodology</h3>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {viewingItem.description || "No detailed methodology provided for this achievement."}
                  </p>
                </div>
                <div className="pt-4 border-t flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <ImageIcon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs font-medium">Quality Assurance</p>
                      <p className="text-[10px] text-muted-foreground uppercase">Standard Compliant</p>
                    </div>
                  </div>
                  <Button variant="secondary" onClick={() => setViewingItem(null)}>Close View</Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
