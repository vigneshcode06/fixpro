import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Wrench, Shield, CheckCircle2 } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

export default function AuthPage() {
  const { user, login, register, isLoggingIn, isRegistering } = useAuth();
  const [, setLocation] = useLocation();

  if (user) {
    if (user.role === "company") setLocation("/dashboard");
    else if (user.role === "worker") setLocation("/worker");
    else if (user.role === "admin") setLocation("/admin");
    return null;
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left: Branding */}
      <div className="hidden lg:flex flex-col justify-between bg-zinc-900 p-12 text-white relative overflow-hidden">
        {/* Abstract Industrial Background */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
            <rect width="100" height="100" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-primary p-2 rounded-sm">
              <Wrench className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-display font-bold tracking-tight">MISSIONFIX</h1>
          </div>
          <p className="text-zinc-400 text-lg max-w-md">The premier platform connecting industrial machinery experts with companies that need them immediately.</p>
        </div>

        <div className="relative z-10 space-y-6">
          <Feature icon={<CheckCircle2 />} title="Rapid Response" desc="Connect with qualified technicians within minutes." />
          <Feature icon={<Shield />} title="Verified Professionals" desc="Every worker is vetted for skill and reliability." />
          <Feature icon={<Wrench />} title="Specialized Tooling" desc="Match specific machine types to specialized experts." />
        </div>

        <div className="relative z-10 text-xs text-zinc-600 font-mono">
          © 2024 MISSIONFIX INDUSTRIAL SYSTEMS
        </div>
      </div>

      {/* Right: Forms */}
      <div className="flex items-center justify-center p-6 lg:p-12">
        <Card className="w-full max-w-md shadow-xl border-t-4 border-t-primary">
          <Tabs defaultValue="login" className="w-full">
            <CardHeader>
              <TabsList className="grid w-full grid-cols-2 mb-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>
              <CardTitle className="text-2xl font-display text-center">Welcome Back</CardTitle>
              <CardDescription className="text-center">Access your industrial dashboard</CardDescription>
            </CardHeader>
            
            <CardContent>
              <TabsContent value="login">
                <LoginForm onSubmit={login} isLoading={isLoggingIn} />
              </TabsContent>
              
              <TabsContent value="register">
                <RegisterForm onSubmit={register} isLoading={isRegistering} />
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex gap-4 items-start">
      <div className="mt-1 text-primary">{icon}</div>
      <div>
        <h3 className="font-bold text-white">{title}</h3>
        <p className="text-zinc-400 text-sm">{desc}</p>
      </div>
    </div>
  );
}

function LoginForm({ onSubmit, isLoading }: { onSubmit: (data: any) => void, isLoading: boolean }) {
  const form = useForm({
    defaultValues: { username: "", password: "" }
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username (Email)</FormLabel>
              <FormControl><Input {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl><Input type="password" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full btn-primary-industrial" disabled={isLoading}>
          {isLoading ? "Authenticating..." : "Login Securely"}
        </Button>
      </form>
    </Form>
  );
}

function RegisterForm({ onSubmit, isLoading }: { onSubmit: (data: any) => void, isLoading: boolean }) {
  const form = useForm({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
      fullName: "",
      phone: "",
      role: "company" as const,
      city: "",
      pincode: "",
      state: "",
      building: "",
      area: "",
      district: "",
      specialization: "",
      bio: "",
    }
  });

  const selectedRole = form.watch("role");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>I am a...</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="company">Company (Hiring)</SelectItem>
                    <SelectItem value="worker">Worker (Looking for work)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Full Name / Company Name</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Email (Username)</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Password</FormLabel>
                <FormControl><Input type="password" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Phone Number</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="col-span-2 my-2 flex items-center gap-2">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground uppercase font-bold">Location Details</span>
            <Separator className="flex-1" />
          </div>

          <FormField control={form.control} name="city" render={({ field }) => (
            <FormItem><FormLabel>City</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="pincode" render={({ field }) => (
            <FormItem><FormLabel>Pincode</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="state" render={({ field }) => (
            <FormItem><FormLabel>State</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="area" render={({ field }) => (
            <FormItem><FormLabel>Area</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
          )} />

          {selectedRole === "worker" && (
            <>
              <div className="col-span-2 my-2 flex items-center gap-2">
                <Separator className="flex-1" />
                <span className="text-xs text-muted-foreground uppercase font-bold">Specialization</span>
                <Separator className="flex-1" />
              </div>

              <FormField
                control={form.control}
                name="specialization"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>What machine/system do you specialize in? (Optional)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select or type below" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Hydraulic Systems">Hydraulic Systems</SelectItem>
                        <SelectItem value="Electrical Systems">Electrical Systems</SelectItem>
                        <SelectItem value="Mechanical Systems">Mechanical Systems</SelectItem>
                        <SelectItem value="Pneumatic Systems">Pneumatic Systems</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Add a bio (Optional)</FormLabel>
                    <FormControl>
                      <textarea
                        {...field}
                        className="flex min-h-24 w-full rounded-sm border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="Tell workers about your experience and skills..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}
        </div>

        <Button type="submit" className="w-full btn-primary-industrial mt-4" disabled={isLoading}>
          {isLoading ? "Creating Account..." : "Create Account"}
        </Button>
      </form>
    </Form>
  );
}
