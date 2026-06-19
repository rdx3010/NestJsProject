import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MOCK_CREATORS } from "@/lib/mock-data";
import type { Creator } from "@/types";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

let creatorsDb = [...MOCK_CREATORS];

export function useCreators() {
  return useQuery({
    queryKey: ["creators"],
    queryFn: async () => {
      await delay(300);
      return [...creatorsDb];
    },
  });
}

export function useCreateCreator() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (creator: Omit<Creator, "id" | "projects" | "revenue" | "joinedAt">) => {
      await delay(300);
      const newCreator: Creator = {
        ...creator,
        id: `c${Date.now()}`,
        projects: 0,
        revenue: 0,
        joinedAt: new Date().toISOString().split("T")[0],
      };
      creatorsDb = [newCreator, ...creatorsDb];
      return newCreator;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["creators"] }),
  });
}

export function useUpdateCreator() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (updated: Creator) => {
      await delay(300);
      creatorsDb = creatorsDb.map((c) => (c.id === updated.id ? updated : c));
      return updated;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["creators"] }),
  });
}

export function useToggleCreatorStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await delay(200);
      creatorsDb = creatorsDb.map((c) =>
        c.id === id ? { ...c, isActive: !c.isActive } : c
      );
      return id;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["creators"] }),
  });
}
