import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertReview, type InsertPortfolioItem } from "@shared/routes";

// Portfolio
export function usePortfolio(workerId: number) {
  return useQuery({
    queryKey: [api.worker.portfolio.list.path, workerId],
    queryFn: async () => {
      const url = buildUrl(api.worker.portfolio.list.path, { id: workerId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch portfolio");
      return api.worker.portfolio.list.responses[200].parse(await res.json());
    },
    enabled: !!workerId,
  });
}

export function useCreatePortfolioItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertPortfolioItem) => {
      const res = await fetch(api.worker.portfolio.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to add portfolio item");
      return api.worker.portfolio.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.worker.portfolio.list.path, variables.workerId] });
    },
  });
}

// Reviews
export function useReviews(workerId: number) {
  return useQuery({
    queryKey: [api.worker.reviews.list.path, workerId],
    queryFn: async () => {
      const url = buildUrl(api.worker.reviews.list.path, { id: workerId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch reviews");
      return api.worker.reviews.list.responses[200].parse(await res.json());
    },
    enabled: !!workerId,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ workerId, ...data }: InsertReview & { workerId: number }) => {
      const url = buildUrl(api.worker.reviews.create.path, { id: workerId });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to submit review");
      return api.worker.reviews.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.worker.reviews.list.path, variables.workerId] });
    },
  });
}
