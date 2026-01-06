import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertFieldLog } from "@shared/routes";
import { z } from "zod";

export function useLogs(intersectionId?: number) {
  return useQuery({
    queryKey: [api.logs.list.path, intersectionId],
    queryFn: async () => {
      // Build query params
      const params = new URLSearchParams();
      if (intersectionId) params.append("intersectionId", intersectionId.toString());
      
      const url = `${api.logs.list.path}?${params.toString()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch logs");
      return api.logs.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertFieldLog) => {
      // Ensure intersectionId is a number
      const payload = { ...data, intersectionId: Number(data.intersectionId) };
      
      const res = await fetch(api.logs.create.path, {
        method: api.logs.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create log");
      }
      
      return api.logs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.logs.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.trends.mostLogs.path] });
    },
  });
}

export function useDeleteLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const path = api.logs.delete.path.replace(":id", id.toString());
      const res = await fetch(path, {
        method: api.logs.delete.method,
      });
      if (!res.ok) throw new Error("Failed to delete log");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.logs.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.trends.mostLogs.path] });
    },
  });
}

export function useDiagnoseError() {
  return useMutation({
    mutationFn: async (data: { errorCode: string; context?: string }) => {
      const res = await fetch(api.ai.diagnose.path, {
        method: api.ai.diagnose.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) throw new Error("Failed to diagnose error");
      return api.ai.diagnose.responses[200].parse(await res.json());
    },
  });
}

export function useTrendsMostLogs() {
  return useQuery({
    queryKey: [api.trends.mostLogs.path],
    queryFn: async () => {
      const res = await fetch(api.trends.mostLogs.path);
      if (!res.ok) throw new Error("Failed to fetch trends");
      return api.trends.mostLogs.responses[200].parse(await res.json());
    },
  });
}
