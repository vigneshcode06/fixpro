import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Upload, X, Loader2, ArrowLeft, AlertTriangle, AlertCircle, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { insertMissionSchema, MachineTypes } from "@shared/schema";
import { z } from "zod";

const createMissionSchema = insertMissionSchema.extend({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
});

type CreateMissionInput = z.infer<typeof createMissionSchema>;

export default function CreateMission() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [images, setImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<CreateMissionInput>({
    resolver: zodResolver(createMissionSchema),
    defaultValues: {
      title: "",
      description: "",
      machineType: "",
      priority: "medium",
      images: [],
      companyId: user?.id || "",
      buildingStreet: user?.buildingStreet || "",
      areaLocality: user?.areaLocality || "",
      city: user?.city || "",
      district: user?.district || "",
      state: user?.state || "",
      pincode: user?.pincode || "",
    },
  });

  const createMissionMutation = useMutation({
    mutationFn: async (data: CreateMissionInput) => {
      return apiRequest("POST", "/api/missions", { ...data, images });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/missions/company"] });
      toast({ title: "Mission created!", description: "Your mission has been posted successfully." });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (images.length + files.length > 5) {
      toast({ 
        title: "Too many images", 
        description: "You can only upload up to 5 images", 
        variant: "destructive" 
      });
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append("images", file));

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Upload failed");
      }

      const { urls } = await res.json();
      setImages((prev) => [...prev, ...urls]);
    } catch (error) {
      toast({ title: "Upload failed", description: "Please try again", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = (data: CreateMissionInput) => {
    if (images.length === 0) {
      toast({ 
        title: "Images required", 
        description: "Please upload at least one image of the issue", 
        variant: "destructive" 
      });
      return;
    }
    createMissionMutation.mutate({ ...data, images });
  };

  const priorityOptions = [
    { value: "low", label: "Low Priority", icon: Minus, color: "text-muted-foreground" },
    { value: "medium", label: "Medium Priority", icon: AlertCircle, color: "text-chart-2" },
    { value: "high", label: "High Priority", icon: AlertTriangle, color: "text-destructive" },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/")} data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-page-title">Create New Mission</h1>
            <p className="text-muted-foreground">Report a machine issue that needs repair</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Mission Details</CardTitle>
            <CardDescription>
              Provide information about the machine issue to help workers understand the problem
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-4">
                  <FormLabel>Images (1-5 required)</FormLabel>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {images.map((url, index) => (
                      <div key={index} className="relative aspect-video rounded-md overflow-hidden bg-muted">
                        <img src={url} alt={`Upload ${index + 1}`} className="w-full h-full object-cover" />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-1 right-1 h-6 w-6"
                          onClick={() => removeImage(index)}
                          data-testid={`button-remove-image-${index}`}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    {images.length < 5 && (
                      <label className="aspect-video rounded-md border-2 border-dashed border-muted-foreground/25 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-muted-foreground/50 transition-colors">
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={handleImageUpload}
                          disabled={isUploading}
                          data-testid="input-image-upload"
                        />
                        {isUploading ? (
                          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        ) : (
                          <>
                            <Upload className="h-6 w-6 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">Upload Image</span>
                          </>
                        )}
                      </label>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Upload clear photos of the machine issue. Maximum 5 images.
                  </p>
                </div>

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., CNC Machine spindle not working" 
                          data-testid="input-title"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Issue Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe the issue in detail. What happened? When did it start? Any error codes or unusual sounds?"
                          className="min-h-[120px]"
                          data-testid="input-description"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="machineType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Machine Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-machine-type">
                              <SelectValue placeholder="Select machine type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {MachineTypes.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-priority">
                              <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {priorityOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                <div className="flex items-center gap-2">
                                  <option.icon className={`h-4 w-4 ${option.color}`} />
                                  {option.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <FormLabel>Location</FormLabel>
                    <span className="text-xs text-muted-foreground">From your profile</span>
                  </div>
                  <div className="p-4 rounded-md bg-muted/50 space-y-2 text-sm">
                    <p>{user?.buildingStreet}</p>
                    <p>{user?.areaLocality}</p>
                    <p>{user?.city}, {user?.district}</p>
                    <p>{user?.state} - {user?.pincode}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLocation("/")}
                    className="flex-1"
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={createMissionMutation.isPending}
                    data-testid="button-submit"
                  >
                    {createMissionMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Create Mission
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
