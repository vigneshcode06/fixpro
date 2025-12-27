import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMissionSchema, type InsertMission } from "@shared/schema";
import { useCreateMission } from "@/hooks/use-missions";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Upload } from "lucide-react";
import { useState } from "react";

export default function CreateMissionPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { mutate, isPending } = useCreateMission();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const form = useForm<InsertMission>({
    resolver: zodResolver(insertMissionSchema),
    defaultValues: {
      title: "",
      description: "",
      machineType: "",
      priority: "Medium",
      images: [],
    },
  });

  // Mock upload for MVP - allows user to just paste a URL or we simulate a file input
  // In a real app, this would upload to S3/Storage and return a URL
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a fake URL for local preview/demo purposes
      // In production, upload file here and use returned URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      // For demo, we'll just save a placeholder image URL or the blob URL
      // Ideally we should upload this to the server
      form.setValue("images", ["https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80"]); 
    }
  };

  function onSubmit(values: InsertMission) {
    mutate(values, {
      onSuccess: () => {
        toast({ title: "Mission created!", description: "Workers can now view your request." });
        setLocation("/company/dashboard");
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message,
        });
      },
    });
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Create New Mission</h1>
        <p className="text-slate-500">Describe the machine issue to find the right expert.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mission Details</CardTitle>
          <CardDescription>Provide detailed information for better worker matches.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mission Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Hydraulic Press Malfunction" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="machineType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Machine Type</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. CNC Lathe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Low">Low - Routine Check</SelectItem>
                          <SelectItem value="Medium">Medium - Needs Attention</SelectItem>
                          <SelectItem value="High">High - Production Stalled</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description of Issue</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe what's wrong, error codes, strange noises, etc." 
                        className="min-h-[120px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <FormLabel>Evidence Image</FormLabel>
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
                  <Input 
                    type="file" 
                    accept="image/*" 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleImageChange}
                  />
                  {previewUrl ? (
                    <div className="relative w-full h-48">
                      <img src={previewUrl} alt="Preview" className="w-full h-full object-contain" />
                    </div>
                  ) : (
                    <>
                      <div className="bg-primary/10 p-3 rounded-full mb-3">
                        <Upload className="h-6 w-6 text-primary" />
                      </div>
                      <p className="text-sm font-medium text-slate-900">Click to upload photo</p>
                      <p className="text-xs text-slate-500 mt-1">SVG, PNG, JPG or GIF (max. 800x400px)</p>
                    </>
                  )}
                </div>
                <p className="text-xs text-slate-500">* For this demo, a stock image will be used if you upload.</p>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setLocation("/company/dashboard")}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Post Mission
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
