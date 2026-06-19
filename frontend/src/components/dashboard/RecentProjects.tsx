import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Project } from "@/types";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  completed: "bg-blue-100 text-blue-700",
  on_hold: "bg-yellow-100 text-yellow-700",
  cancelled: "bg-red-100 text-red-700",
};

interface RecentProjectsProps {
  projects: Project[];
}

export function RecentProjects({ projects }: RecentProjectsProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Recent Projects</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {projects.slice(0, 5).map((p) => (
          <div key={p.id} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.client}</p>
              </div>
              <Badge className={`text-xs border-0 shrink-0 ${STATUS_STYLES[p.status]}`}>
                {p.status.replace("_", " ")}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Progress value={p.progress} className="h-1.5 flex-1" />
              <span className="text-xs text-muted-foreground w-8 text-right">{p.progress}%</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
