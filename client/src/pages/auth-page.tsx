import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Loader2, Briefcase, Building2 } from "lucide-react";
import { useLocation } from "wouter";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export default function AuthPage() {
  const { loginMutation, registerMutation, user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("login");

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const registerForm = useForm({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
      role: "worker",
      name: "",
      phone: "",
      city: "",
      pincode: "",
      building: "",
      area: "",
      district: "",
      state: "",
      experience: "",
      specialties: [],
      customSpecialty: "",
    },
  });

  const workerSpecialties = [
    "Electrical Repair",
    "Hydraulic Systems",
    "Welding",
    "CNC Maintenance"
  ];

  if (user) {
    if (user.role === 'admin') {
      setLocation('/admin');
    } else if (user.role === 'company') {
      setLocation('/company/dashboard');
    } else {
      setLocation('/missions');
    }
    return null;
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Panel - Hero */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-primary text-primary-foreground overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10" 
             style={{ 
               backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", 
               backgroundSize: "32px 32px" 
             }} 
        />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 text-3xl font-display font-bold">
            <Briefcase className="w-8 h-8 text-accent" />
            MissionFix
          </div>
          <p className="mt-4 text-primary-foreground/80 max-w-md text-lg">
            Connecting industrial experts with critical maintenance missions. Fast, reliable, and professional.
          </p>
        </div>

        {/* Hero Image */}
        <div className="relative z-10 mt-12">
          {/* industrial warehouse machinery */}
          <img 
            src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80" 
            alt="Industrial Machinery" 
            className="rounded-2xl shadow-2xl border border-white/10"
          />
        </div>

        <div className="relative z-10 text-sm text-primary-foreground/50">
          © 2024 MissionFix Platform. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Auth Forms */}
      <div className="flex items-center justify-center p-6 lg:p-12 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h1 className="text-3xl font-bold font-display text-foreground">Welcome Back</h1>
            <p className="text-muted-foreground mt-2">Sign in to your account or create a new one.</p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <Card className="p-6 border-border/50 shadow-lg">
                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit((d) => loginMutation.mutate(d))} className="space-y-4">
                    <FormField
                      control={loginForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email / Username</FormLabel>
                          <FormControl>
                            <Input placeholder="user@example.com" {...field} className="input-modern" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input type="password" placeholder="••••••••" {...field} className="input-modern" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button 
                      type="submit" 
                      className="w-full btn-primary" 
                      disabled={loginMutation.isPending}
                    >
                      {loginMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sign In"}
                    </Button>
                  </form>
                </Form>
              </Card>
            </TabsContent>

            <TabsContent value="register">
              <Card className="p-6 border-border/50 shadow-lg max-h-[600px] overflow-y-auto custom-scrollbar">
                <Form {...registerForm}>
                  <form onSubmit={registerForm.handleSubmit((d) => registerMutation.mutate(d))} className="space-y-4">
                    <FormField
                      control={registerForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>I am a...</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="input-modern">
                                <SelectValue placeholder="Select role" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="worker">Skilled Worker</SelectItem>
                              <SelectItem value="company">Company / Industrial Plant</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={registerForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                              <Input placeholder="John Doe" {...field} className="input-modern" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input placeholder="john@example.com" {...field} className="input-modern" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                       <FormField
                        control={registerForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••••" {...field} className="input-modern" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Phone</FormLabel>
                            <FormControl>
                              <Input placeholder="+1234567890" {...field} className="input-modern" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>City</FormLabel>
                            <FormControl>
                              <Input placeholder="Mumbai" {...field} className="input-modern" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="pincode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Pincode</FormLabel>
                            <FormControl>
                              <Input placeholder="400001" {...field} className="input-modern" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {registerForm.watch("role") === "worker" && (
                      <div className="space-y-4 pt-4 border-t border-border/50">
                        <FormField
                          control={registerForm.control}
                          name="specialties"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Specialties</FormLabel>
                              <div className="grid grid-cols-2 gap-2">
                                {workerSpecialties.map((specialty) => (
                                  <label key={specialty} className="flex items-center gap-2 p-2 rounded-lg border border-border/50 hover:bg-secondary/50 cursor-pointer transition-colors">
                                    <input
                                      type="checkbox"
                                      className="rounded border-border"
                                      checked={field.value?.includes(specialty)}
                                      onChange={(e) => {
                                        const value = (field.value as string[]) || [];
                                        if (e.target.checked) {
                                          field.onChange([...value, specialty]);
                                        } else {
                                          field.onChange(value.filter((v: string) => v !== specialty));
                                        }
                                      }}
                                    />
                                    <span className="text-sm">{specialty}</span>
                                  </label>
                                ))}
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={registerForm.control}
                          name="customSpecialty"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Other Specialty (Optional)</FormLabel>
                              <FormControl>
                                <Input placeholder="Type your specialty..." {...field} className="input-modern" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    )}
                    
                    <Button 
                      type="submit" 
                      className="w-full btn-primary" 
                      disabled={registerMutation.isPending}
                    >
                      {registerMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Account"}
                    </Button>
                  </form>
                </Form>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
