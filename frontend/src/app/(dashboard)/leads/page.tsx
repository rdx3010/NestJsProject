"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { LeadCard } from "@/components/leads/LeadCard";
import { NewLeadModal } from "@/components/leads/NewLeadModal";
import { useLeads, useUpdateLead } from "@/hooks/use-leads";
import { useAuthStore } from "@/store/auth-store";
import { hasPermission } from "@/lib/permissions";
import { Skeleton } from "@/components/ui/skeleton";
import type { Lead, LeadStatus } from "@/types";
import { Plus, Users, UserCheck, Star } from "lucide-react";
import { toast } from "sonner";

export default function LeadsPage() {
  const [showModal, setShowModal] = useState(false);
  const user = useAuthStore((s) => s.user);
  const canCreate = user ? hasPermission(user.role, "leads", "create") : false;

  const { data: newLeads, isLoading: loadingNew } = useLeads("new");
  const { data: assignedLeads, isLoading: loadingAssigned } = useLeads("assigned");
  const { data: convertedLeads, isLoading: loadingConverted } = useLeads("converted");
  const { mutate: updateLead } = useUpdateLead();

  function handleStatusChange(lead: Lead, status: LeadStatus) {
    updateLead(
      { ...lead, status },
      {
        onSuccess: () => toast.success(`Lead moved to ${status}`),
        onError: () => toast.error("Failed to update lead"),
      }
    );
  }

  function LeadGrid({ leads, loading }: { leads?: Lead[]; loading: boolean }) {
    if (loading) {
      return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      );
    }
    if (!leads?.length) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
            <Users className="h-6 w-6 text-slate-400" />
          </div>
          <p className="text-sm text-muted-foreground">No leads in this category</p>
        </div>
      );
    }
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {leads.map((lead) => (
          <LeadCard key={lead.id} lead={lead} onStatusChange={handleStatusChange} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Leads</h2>
          <p className="text-sm text-muted-foreground">Manage and track your leads pipeline</p>
        </div>
        {canCreate && (
          <Button className="gap-2 shrink-0" onClick={() => setShowModal(true)}>
            <Plus className="h-4 w-4" />
            Add Lead
          </Button>
        )}
      </div>

      <Tabs defaultValue="new">
        <TabsList className="bg-slate-100">
          <TabsTrigger value="new" className="gap-2 data-[state=active]:bg-white">
            <Users className="h-3.5 w-3.5" />
            New
            <span className="ml-1 rounded-full bg-blue-100 text-blue-700 px-1.5 py-0.5 text-[10px] font-semibold">
              {newLeads?.length ?? 0}
            </span>
          </TabsTrigger>
          <TabsTrigger value="assigned" className="gap-2 data-[state=active]:bg-white">
            <UserCheck className="h-3.5 w-3.5" />
            Assigned
            <span className="ml-1 rounded-full bg-amber-100 text-amber-700 px-1.5 py-0.5 text-[10px] font-semibold">
              {assignedLeads?.length ?? 0}
            </span>
          </TabsTrigger>
          <TabsTrigger value="converted" className="gap-2 data-[state=active]:bg-white">
            <Star className="h-3.5 w-3.5" />
            Converted
            <span className="ml-1 rounded-full bg-green-100 text-green-700 px-1.5 py-0.5 text-[10px] font-semibold">
              {convertedLeads?.length ?? 0}
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="new" className="mt-4">
          <LeadGrid leads={newLeads} loading={loadingNew} />
        </TabsContent>
        <TabsContent value="assigned" className="mt-4">
          <LeadGrid leads={assignedLeads} loading={loadingAssigned} />
        </TabsContent>
        <TabsContent value="converted" className="mt-4">
          <LeadGrid leads={convertedLeads} loading={loadingConverted} />
        </TabsContent>
      </Tabs>

      <NewLeadModal open={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
}
