import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateMission } from "@/hooks/use-missions";
import { insertMissionSchema } from "@shared/schema";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";

// Extend schema for form validation
const formSchema = insertMissionSchema.extend({
  priority: z.enum(["Low", "Medium", "High"]),
});

export default function CreateMission() {
  const [, setLocation] = useLocation();
  const { mutate: createMission, isPending } = useCreateMission();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      machineType: "",
      priority: "Medium",
      images: [],
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createMission(data, {
      onSuccess: () => setLocation("/dashboard"),
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Dashboard
      </Link>

      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-display font-bold">New Mission</h1>
        <p className="text-muted-foreground">Describe the machine issue to find the right technician.</p>
      </div>

      <Card className="industrial-card border-t-4 border-t-primary">
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mission Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. CNC Machine Hydraulic Failure" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="machineType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Machine Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="CNC Machine">CNC Machine</SelectItem>
                          <SelectItem value="Lathe">Lathe</SelectItem>
                          <SelectItem value="Hydraulic Press">Hydraulic Press</SelectItem>
                          <SelectItem value="Conveyor System">Conveyor System</SelectItem>
                          <SelectItem value="Industrial Motor">Industrial Motor</SelectItem>
                          <SelectItem value="Robotic Arm">Robotic Arm</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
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
                      <FormLabel>Priority Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Low">Low - Routine Maintenance</SelectItem>
                          <SelectItem value="Medium">Medium - Affects Efficiency</SelectItem>
                          <SelectItem value="High">High - Production Halted</SelectItem>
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
                    <FormLabel>Detailed Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe the symptoms, error codes, and what happened before the failure..." 
                        className="min-h-[120px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="p-4 bg-muted/20 border border-dashed rounded-sm text-center">
                <p className="text-sm text-muted-foreground mb-2">Photo Upload (Mock)</p>
                <Button type="button" variant="outline" size="sm" onClick={() => alert("Image upload mocked for demo")}>
                  Upload Images
                </Button>
              </div>

              <div className="flex justify-end pt-4">
                <Button type="submit" className="btn-primary-industrial min-w-[150px]" disabled={isPending}>
                  {isPending ? "Publishing..." : "Publish Mission"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
