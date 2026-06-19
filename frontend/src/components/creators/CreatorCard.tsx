"use client";

import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Mail, Phone } from "lucide-react";
import type { Creator } from "@/types";

interface CreatorCardProps {
  creator: Creator;
  onEdit?: (creator: Creator) => void;
  onToggleStatus?: (id: string) => void;
  canEdit?: boolean;
}

const formatFollowers = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : `${(n / 1_000).toFixed(0)}K`;

export function CreatorCard({ creator, onEdit, onToggleStatus, canEdit }: CreatorCardProps) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <div className="h-12 w-12 rounded-full bg-linear-to-br from-blue-400 to-purple-600 flex items-center justify-center text-white text-lg font-bold shrink-0">
          {creator.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold text-slate-800 truncate">{creator.name}</p>
              <p className="text-xs text-muted-foreground">{creator.niche}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {canEdit && (
                <Switch
                  checked={creator.isActive}
                  onCheckedChange={() => onToggleStatus?.(creator.id)}
                  className="data-[state=checked]:bg-green-500 scale-75"
                />
              )}
              {canEdit && (
                <DropdownMenu>
                  <DropdownMenuTrigger className="inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-slate-100">
                    <MoreHorizontal className="h-4 w-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit?.(creator)}>
                      <Pencil className="mr-2 h-4 w-4" /> Edit
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Mail className="h-3 w-3 shrink-0" />
          <span className="truncate">{creator.email}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Phone className="h-3 w-3 shrink-0" />
          <span>{creator.phone}</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1">
        {creator.platforms.map((p) => (
          <Badge key={p} variant="secondary" className="text-[10px] px-1.5 py-0">
            {p}
          </Badge>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-3">
        <div className="text-center">
          <p className="text-sm font-bold text-slate-800">{formatFollowers(creator.followers)}</p>
          <p className="text-[10px] text-muted-foreground">Followers</p>
        </div>
        <div className="text-center border-x">
          <p className="text-sm font-bold text-slate-800">{creator.projects}</p>
          <p className="text-[10px] text-muted-foreground">Projects</p>
        </div>
        <div className="text-center">
          <p className="text-sm font-bold text-slate-800">
            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact" }).format(creator.revenue)}
          </p>
          <p className="text-[10px] text-muted-foreground">Revenue</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <Badge
          className={`text-xs border-0 ${
            creator.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"
          }`}
        >
          {creator.isActive ? "Active" : "Inactive"}
        </Badge>
        <span className="text-xs text-muted-foreground">
          Joined {new Date(creator.joinedAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
        </span>
      </div>
    </div>
  );
}
