"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/store/auth-store";
import { ROLE_PERMISSIONS } from "@/lib/permissions";
import { Shield, Check, X } from "lucide-react";

const MODULE_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  projects: "Projects",
  leads: "Leads",
  creators: "Creators",
  settings: "Settings",
};

const ACTION_LABELS = ["view", "create", "edit", "delete"] as const;

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;

  const permissions = ROLE_PERMISSIONS[user.role];

  return (
    <div className="max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-500" />
            Role & Permissions
          </CardTitle>
          <CardDescription>
            Your current role and access levels across all modules.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-sm font-medium">Logged in as</p>
              <p className="text-lg font-bold text-slate-800">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <Badge className={`ml-auto text-sm px-3 py-1 border-0 ${
              user.role === "super_admin" ? "bg-purple-100 text-purple-700"
              : user.role === "admin" ? "bg-blue-100 text-blue-700"
              : "bg-green-100 text-green-700"
            }`}>
              {user.role.replace("_", " ")}
            </Badge>
          </div>

          <Separator />

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2 text-left font-semibold text-slate-700">Module</th>
                  {ACTION_LABELS.map((a) => (
                    <th key={a} className="py-2 text-center font-semibold text-slate-700 capitalize px-3">
                      {a}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(permissions).map(([module, perms]) => (
                  <tr key={module} className="border-b last:border-0">
                    <td className="py-2.5 font-medium text-slate-800">{MODULE_LABELS[module]}</td>
                    {ACTION_LABELS.map((action) => (
                      <td key={action} className="py-2.5 text-center px-3">
                        {perms[action] ? (
                          <Check className="h-4 w-4 text-green-500 mx-auto" />
                        ) : (
                          <X className="h-4 w-4 text-slate-300 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
