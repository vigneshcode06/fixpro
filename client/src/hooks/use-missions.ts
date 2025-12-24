import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertMission } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useMissions(filters?: { city?: string; pincode?: string; role?: "company" | "worker" | "admin" }) {
  const queryKey = filters ? [api.missions.list.path, filters] : [api.missions.list.path];
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Build query string manually or use URLSearchParams if needed, 
      // but simplistic object spread is often not enough for nested objects.
      // Here filters are simple.
      const url = new URL(api.missions.list.path, window.location.origin);
      if (filters?.city) url.searchParams.append("city", filters.city);
      if (filters?.pincode) url.searchParams.append("pincode", filters.pincode);
      if (filters?.role) url.searchParams.append("role", filters.role);
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch missions");
      return api.missions.list.responses[200].parse(await res.json());
    },
  });
}

export function useMission(id: number) {
  return useQuery({
    queryKey: [api.missions.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.missions.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch mission");
      return api.missions.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateMission() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertMission) => {
      const res = await fetch(api.missions.create.path, {
        method: api.missions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create mission");
      return api.missions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.missions.list.path] });
      toast({ title: "Mission Posted", description: "Workers in your area will be notified." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useUpdateMissionStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "Pending" | "Accepted" | "Approved" | "In Progress" | "Completed" | "Cancelled" }) => {
      const url = buildUrl(api.missions.updateStatus.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update status");
      return api.missions.updateStatus.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.missions.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.missions.get.path, variables.id] });
      toast({ title: "Status Updated", description: `Mission marked as ${variables.status}` });
    },
  });
}

export function useAssignWorker() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, workerId }: { id: number; workerId: number }) => {
      const url = buildUrl(api.missions.assignWorker.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workerId }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to assign worker");
      return api.missions.assignWorker.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.missions.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.missions.get.path, variables.id] });
      toast({ title: "Worker Assigned", description: "Mission is now ready to start." });
    },
  });
}
