"use client";

import { Users, FolderKanban, CheckCircle2, DollarSign, TrendingUp } from "lucide-react";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { LeadsChart } from "@/components/dashboard/LeadsChart";
import { RecentProjects } from "@/components/dashboard/RecentProjects";
import { useDashboardStats, useRevenueChart, useLeadsChart } from "@/hooks/use-dashboard";
import { MOCK_PROJECTS, MOCK_CREATORS } from "@/lib/mock-data";

const formatCurrency = (v: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(v);

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: revenueData, isLoading: revenueLoading } = useRevenueChart();
  const { data: leadsData, isLoading: leadsLoading } = useLeadsChart();

  const STAT_CARDS = [
    { title: "Total Clients", value: stats?.totalClients.toLocaleString() ?? "—", change: 8.2, icon: Users, iconColor: "text-blue-600", iconBg: "bg-blue-100" },
    { title: "Total Projects", value: stats?.totalProjects.toLocaleString() ?? "—", change: 4.5, icon: FolderKanban, iconColor: "text-purple-600", iconBg: "bg-purple-100" },
    { title: "Active Projects", value: stats?.activeProjects.toLocaleString() ?? "—", change: 12.1, icon: CheckCircle2, iconColor: "text-green-600", iconBg: "bg-green-100" },
    { title: "Revenue", value: stats ? formatCurrency(stats.revenue) : "—", change: 18.7, icon: DollarSign, iconColor: "text-amber-600", iconBg: "bg-amber-100" },
    { title: "Total Leads", value: stats?.leads.toLocaleString() ?? "—", change: -3.1, icon: TrendingUp, iconColor: "text-rose-600", iconBg: "bg-rose-100" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {STAT_CARDS.map((card) => (
          <StatsCard key={card.title} {...card} loading={statsLoading} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <RevenueChart data={revenueData} loading={revenueLoading} />
        <LeadsChart data={leadsData} loading={leadsLoading} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentProjects projects={MOCK_PROJECTS} />
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-4">Top Creators</h3>
          <div className="space-y-3">
            {MOCK_CREATORS.slice(0, 5).map((c) => (
              <div key={c.id} className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                  {c.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.niche}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-medium">{(c.followers / 1000).toFixed(0)}K</p>
                  <span className={`text-xs ${c.isActive ? "text-green-600" : "text-slate-400"}`}>
                    {c.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
