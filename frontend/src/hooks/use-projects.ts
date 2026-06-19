import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { MOCK_PROJECTS } from "@/lib/mock-data";
import type { Project, ProjectStatus } from "@/types";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

let projectsDb = [...MOCK_PROJECTS];

export function useProjects(filters?: { search?: string; status?: ProjectStatus | "all" }) {
  return useQuery({
    queryKey: ["projects", filters],
    queryFn: async () => {
      await delay(300);
      let data = [...projectsDb];
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        data = data.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.client.toLowerCase().includes(q)
        );
      }
      if (filters?.status && filters.status !== "all") {
        data = data.filter((p) => p.status === filters.status);
      }
      return data;
    },
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: ["projects", id],
    queryFn: async () => {
      await delay(200);
      return projectsDb.find((p) => p.id === id) ?? null;
    },
    enabled: !!id,
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (updated: Project) => {
      await delay(300);
      projectsDb = projectsDb.map((p) => (p.id === updated.id ? updated : p));
      return updated;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await delay(300);
      projectsDb = projectsDb.filter((p) => p.id !== id);
      return id;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });
}
