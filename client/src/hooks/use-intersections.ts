import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertIntersection } from "@shared/routes";

export function useIntersections() {
  return useQuery({
    queryKey: [api.intersections.list.path],
    queryFn: async () => {
      const res = await fetch(api.intersections.list.path);
      if (!res.ok) throw new Error("Failed to fetch intersections");
      return api.intersections.list.responses[200].parse(await res.json());
    },
  });
}

export function useIntersection(id: number) {
  return useQuery({
    queryKey: [api.intersections.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.intersections.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch intersection");
      return api.intersections.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useUpdateIntersection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertIntersection>) => {
      const url = buildUrl(api.intersections.update.path, { id });
      const res = await fetch(url, {
        method: api.intersections.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update intersection");
      return api.intersections.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.intersections.list.path] });
    },
  });
}
