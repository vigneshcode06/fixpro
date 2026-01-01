import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { InsertMission } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useMissions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: missions, isLoading } = useQuery({
    queryKey: [api.missions.list.path],
    queryFn: async () => {
      const res = await fetch(api.missions.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch missions");
      return api.missions.list.responses[200].parse(await res.json());
    }
  });

  const createMission = useMutation({
    mutationFn: async (data: InsertMission) => {
      const res = await fetch(api.missions.create.path, {
        method: api.missions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to create mission");
      return api.missions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.missions.list.path] });
      toast({ title: "Mission Created", description: "Your mission is now live for workers." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to create mission." });
    }
  });

  const updateMission = useMutation({
    mutationFn: async ({ id, ...data }: Partial<InsertMission> & { id: number }) => {
      const url = buildUrl(api.missions.update.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to update mission");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.missions.list.path] });
      toast({ title: "Mission Updated", description: "Changes have been saved." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to update mission." });
    }
  });

  return { missions, isLoading, createMission, updateMission };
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
    enabled: !!id
  });
}

export function useMissionActions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const applyToMission = useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.missions.apply.path, { id });
      const res = await fetch(url, { method: "POST", credentials: "include" });
      if (!res.ok) throw new Error("Failed to apply");
      return api.missions.apply.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.missions.list.path] });
      toast({ title: "Application Sent", description: "The company will review your profile." });
    }
  });

  const approveWorker = useMutation({
    mutationFn: async ({ missionId, workerId }: { missionId: number, workerId: number }) => {
      const url = buildUrl(api.missions.approveWorker.path, { id: missionId });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workerId }),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to approve worker");
      return api.missions.approveWorker.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.missions.list.path] });
      toast({ title: "Worker Approved", description: "Mission is now in progress." });
    }
  });

  const createReview = useMutation({
    mutationFn: async (review: any) => {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(review),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to create review");
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.missions.list.path] });
      queryClient.invalidateQueries({ queryKey: [`/api/reviews/${variables.workerId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${variables.workerId}`] });
      toast({ title: "Review Submitted", description: "Thank you for your feedback!" });
    }
  });

  return { applyToMission, approveWorker, createReview };
}

export function useApplications(missionId: number) {
  return useQuery({
    queryKey: [api.missions.applications.path, missionId],
    queryFn: async () => {
      if (!missionId) return [];
      const url = buildUrl(api.missions.applications.path, { id: missionId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch applications");
      return api.missions.applications.responses[200].parse(await res.json());
    },
    enabled: !!missionId
  });
}
