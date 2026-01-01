import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useAdminStats() {
  return useQuery({
    queryKey: [api.admin.stats.path],
    queryFn: async () => {
      const res = await fetch(api.admin.stats.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.admin.stats.responses[200].parse(await res.json());
    }
  });
}

export function useReports() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: reports, isLoading } = useQuery({
    queryKey: [api.admin.reports.path],
    queryFn: async () => {
      const res = await fetch(api.admin.reports.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch reports");
      return api.admin.reports.responses[200].parse(await res.json());
    }
  });

  const resolveReport = useMutation({
    mutationFn: async ({ id, action }: { id: number, action: 'ban' | 'suspend' | 'none' }) => {
      const url = buildUrl(api.admin.resolveReport.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to resolve report");
      return api.admin.resolveReport.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admin.reports.path] });
      toast({ title: "Report Resolved", description: "Action taken successfully." });
    }
  });

  return { reports, isLoading, resolveReport };
}
