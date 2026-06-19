"use client";

import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Phone, Mail, Building2, ArrowRight } from "lucide-react";
import type { Lead, LeadStatus } from "@/types";

const SOURCE_COLORS: Record<string, string> = {
  Website: "bg-blue-100 text-blue-700",
  Referral: "bg-green-100 text-green-700",
  LinkedIn: "bg-indigo-100 text-indigo-700",
  "Cold Email": "bg-orange-100 text-orange-700",
  Conference: "bg-purple-100 text-purple-700",
};

interface LeadCardProps {
  lead: Lead;
  onStatusChange?: (lead: Lead, status: LeadStatus) => void;
}

const NEXT_STATUS: Record<LeadStatus, LeadStatus | null> = {
  new: "assigned",
  assigned: "converted",
  converted: null,
  lost: null,
};

export function LeadCard({ lead, onStatusChange }: LeadCardProps) {
  const nextStatus = NEXT_STATUS[lead.status];

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <div className="h-10 w-10 rounded-full bg-linear-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">
            {lead.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-800 truncate">{lead.name}</p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
              <Building2 className="h-3 w-3 shrink-0" />
              <span className="truncate">{lead.company}</span>
            </div>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md hover:bg-slate-100">
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {nextStatus && (
              <>
                <DropdownMenuItem onClick={() => onStatusChange?.(lead, nextStatus)}>
                  <ArrowRight className="mr-2 h-4 w-4" />
                  Move to {nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1)}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem onClick={() => onStatusChange?.(lead, "lost")} className="text-red-500">
              Mark as Lost
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Mail className="h-3 w-3 shrink-0" />
          <span className="truncate">{lead.email}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Phone className="h-3 w-3 shrink-0" />
          <span>{lead.phone}</span>
        </div>
      </div>

      {lead.notes && (
        <p className="mt-2.5 text-xs text-slate-500 line-clamp-2 italic">"{lead.notes}"</p>
      )}

      <div className="mt-3 flex items-center justify-between">
        <Badge className={`text-xs border-0 ${SOURCE_COLORS[lead.source] ?? "bg-slate-100 text-slate-600"}`}>
          {lead.source}
        </Badge>
        <span className="text-sm font-semibold text-slate-700">
          {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact" }).format(lead.value)}
        </span>
      </div>

      {lead.assignedTo && (
        <div className="mt-2 text-xs text-muted-foreground">
          Assigned to: <span className="font-medium text-slate-700">{lead.assignedTo}</span>
        </div>
      )}
    </div>
  );
}
