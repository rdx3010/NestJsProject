"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { CreatorCard } from "@/components/creators/CreatorCard";
import { CreatorForm } from "@/components/creators/CreatorForm";
import { useCreators, useToggleCreatorStatus } from "@/hooks/use-creators";
import { useAuthStore } from "@/store/auth-store";
import { hasPermission } from "@/lib/permissions";
import type { Creator } from "@/types";
import { Plus, Search, Star } from "lucide-react";
import { toast } from "sonner";

type Filter = "all" | "active" | "inactive";

export default function CreatorsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [showForm, setShowForm] = useState(false);
  const [editCreator, setEditCreator] = useState<Creator | null>(null);

  const user = useAuthStore((s) => s.user);
  const canCreate = user ? hasPermission(user.role, "creators", "create") : false;
  const canEdit = user ? hasPermission(user.role, "creators", "edit") : false;

  const { data: creators, isLoading } = useCreators();
  const { mutate: toggleStatus } = useToggleCreatorStatus();

  const filtered = creators?.filter((c) => {
    const matchSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.niche.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ||
      (filter === "active" && c.isActive) ||
      (filter === "inactive" && !c.isActive);
    return matchSearch && matchFilter;
  });

  function handleToggle(id: string) {
    toggleStatus(id, {
      onSuccess: () => toast.success("Creator status updated"),
      onError: () => toast.error("Failed to update status"),
    });
  }

  function handleEdit(creator: Creator) {
    setEditCreator(creator);
    setShowForm(true);
  }

  function handleClose() {
    setShowForm(false);
    setEditCreator(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Creators</h2>
          <p className="text-sm text-muted-foreground">{filtered?.length ?? 0} creators</p>
        </div>
        {canCreate && (
          <Button className="gap-2 shrink-0" onClick={() => { setEditCreator(null); setShowForm(true); }}>
            <Plus className="h-4 w-4" />
            Add Creator
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search creators or niche..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5">
          {(["all", "active", "inactive"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                filter === f
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-60 w-full rounded-xl" />
          ))}
        </div>
      ) : !filtered?.length ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
            <Star className="h-6 w-6 text-slate-400" />
          </div>
          <p className="text-sm text-muted-foreground">No creators found</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((creator) => (
            <CreatorCard
              key={creator.id}
              creator={creator}
              onEdit={handleEdit}
              onToggleStatus={handleToggle}
              canEdit={canEdit}
            />
          ))}
        </div>
      )}

      <CreatorForm open={showForm} onClose={handleClose} creator={editCreator} />
    </div>
  );
}
