import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MOCK_LEADS } from "@/lib/mock-data";
import type { Lead, LeadStatus } from "@/types";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

let leadsDb = [...MOCK_LEADS];

export function useLeads(status?: LeadStatus) {
  return useQuery({
    queryKey: ["leads", status],
    queryFn: async () => {
      await delay(300);
      return status ? leadsDb.filter((l) => l.status === status) : leadsDb;
    },
  });
}

export function useUpdateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (updated: Lead) => {
      await delay(300);
      leadsDb = leadsDb.map((l) => (l.id === updated.id ? updated : l));
      return updated;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leads"] }),
  });
}

export function useCreateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (lead: Omit<Lead, "id">) => {
      await delay(300);
      const newLead: Lead = { ...lead, id: `l${Date.now()}` };
      leadsDb = [newLead, ...leadsDb];
      return newLead;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leads"] }),
  });
}
