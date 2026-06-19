"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import type { Project } from "@/types";
import { Calendar, DollarSign, User, Tag } from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  completed: "bg-blue-100 text-blue-700",
  on_hold: "bg-yellow-100 text-yellow-700",
  cancelled: "bg-red-100 text-red-700",
};

interface ProjectDetailModalProps {
  project: Project | null;
  open: boolean;
  onClose: () => void;
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-md bg-slate-100 p-1.5 mt-0.5">
        <Icon className="h-4 w-4 text-slate-600" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  );
}

export function ProjectDetailModal({ project, open, onClose }: ProjectDetailModalProps) {
  if (!project) return null;

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(v);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">{project.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <Badge className={`border-0 ${STATUS_STYLES[project.status]}`}>
              {project.status.replace("_", " ")}
            </Badge>
            <span className="text-sm text-muted-foreground">•</span>
            <span className="text-sm text-muted-foreground">{project.client}</span>
          </div>

          <p className="text-sm text-slate-600">{project.description}</p>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{project.progress}%</span>
            </div>
            <Progress value={project.progress} className="h-2" />
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <InfoRow icon={Calendar} label="Start Date" value={project.startDate} />
            <InfoRow icon={Calendar} label="End Date" value={project.endDate} />
            <InfoRow icon={DollarSign} label="Budget" value={formatCurrency(project.budget)} />
            <InfoRow icon={DollarSign} label="Revenue" value={formatCurrency(project.revenue)} />
            <InfoRow icon={User} label="Assigned To" value={project.assignedTo} />
          </div>

          <Separator />

          <div className="flex flex-wrap gap-2">
            <Tag className="h-4 w-4 text-muted-foreground mt-0.5" />
            {project.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
