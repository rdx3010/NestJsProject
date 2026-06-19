"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, Pencil, Trash2 } from "lucide-react";
import { ProjectDetailModal } from "./ProjectDetailModal";
import type { Project } from "@/types";
import { useAuthStore } from "@/store/auth-store";
import { hasPermission } from "@/lib/permissions";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  completed: "bg-blue-100 text-blue-700",
  on_hold: "bg-yellow-100 text-yellow-700",
  cancelled: "bg-red-100 text-red-700",
};

interface ProjectsTableProps {
  projects?: Project[];
  loading?: boolean;
  onDelete?: (id: string) => void;
}

export function ProjectsTable({ projects, loading, onDelete }: ProjectsTableProps) {
  const [selected, setSelected] = useState<Project | null>(null);
  const user = useAuthStore((s) => s.user);

  const canEdit = user ? hasPermission(user.role, "projects", "edit") : false;
  const canDelete = user ? hasPermission(user.role, "projects", "delete") : false;

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead>Project</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Progress</TableHead>
              <TableHead>Budget</TableHead>
              <TableHead>Assigned</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects?.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                  No projects found
                </TableCell>
              </TableRow>
            )}
            {projects?.map((project) => (
              <TableRow key={project.id} className="hover:bg-slate-50">
                <TableCell>
                  <button
                    className="font-medium text-slate-800 hover:text-blue-600 text-left"
                    onClick={() => setSelected(project)}
                  >
                    {project.name}
                  </button>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{project.client}</TableCell>
                <TableCell>
                  <Badge className={`border-0 text-xs ${STATUS_STYLES[project.status]}`}>
                    {project.status.replace("_", " ")}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 min-w-[100px]">
                    <Progress value={project.progress} className="h-1.5 flex-1" />
                    <span className="text-xs text-muted-foreground w-8">{project.progress}%</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact" }).format(project.budget)}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{project.assignedTo}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100">
                      <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSelected(project)}>
                        <Eye className="mr-2 h-4 w-4" /> View Details
                      </DropdownMenuItem>
                      {canEdit && (
                        <DropdownMenuItem>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                      )}
                      {canDelete && (
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => onDelete?.(project.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ProjectDetailModal
        project={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
