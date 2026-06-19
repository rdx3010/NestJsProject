import { useQuery } from "@tanstack/react-query";
import { MOCK_STATS, REVENUE_CHART_DATA, LEADS_CHART_DATA } from "@/lib/mock-data";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      await delay(400);
      return MOCK_STATS;
    },
  });
}

export function useRevenueChart() {
  return useQuery({
    queryKey: ["dashboard", "revenue"],
    queryFn: async () => {
      await delay(500);
      return REVENUE_CHART_DATA;
    },
  });
}

export function useLeadsChart() {
  return useQuery({
    queryKey: ["dashboard", "leads-chart"],
    queryFn: async () => {
      await delay(500);
      return LEADS_CHART_DATA;
    },
  });
}
