"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { MOCK_USERS } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LayoutDashboard, Shield, UserCheck } from "lucide-react";

const ROLE_META = {
  super_admin: {
    icon: Shield,
    color: "bg-purple-100 border-purple-300 hover:border-purple-500",
    badgeClass: "bg-purple-100 text-purple-700",
    label: "Super Admin",
    desc: "Full access to all modules, settings, and permissions.",
  },
  admin: {
    icon: LayoutDashboard,
    color: "bg-blue-100 border-blue-300 hover:border-blue-500",
    badgeClass: "bg-blue-100 text-blue-700",
    label: "Admin",
    desc: "Manage projects, leads, and creators. View-only settings.",
  },
  agent: {
    icon: UserCheck,
    color: "bg-green-100 border-green-300 hover:border-green-500",
    badgeClass: "bg-green-100 text-green-700",
    label: "Agent",
    desc: "Handle leads and view projects. Limited access.",
  },
} as const;

export default function LoginPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const login = useAuthStore((s) => s.login);
  const router = useRouter();

  function handleLogin() {
    if (!selected) return;
    login(selected);
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 mb-4">
            <LayoutDashboard className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-slate-400 mt-2">Select a role to preview the dashboard</p>
        </div>

        <Card className="border-0 shadow-2xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Choose Your Role</CardTitle>
            <CardDescription>
              Each role has different access levels and permissions across the platform.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {MOCK_USERS.map((user) => {
              const meta = ROLE_META[user.role];
              const Icon = meta.icon;
              const isSelected = selected === user.id;
              return (
                <button
                  key={user.id}
                  onClick={() => setSelected(user.id)}
                  className={`w-full text-left rounded-xl border-2 p-4 transition-all duration-200 ${meta.color} ${
                    isSelected ? "border-opacity-100 ring-2 ring-offset-1 ring-blue-500" : "border-opacity-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-lg bg-white/60 p-2">
                      <Icon className="w-5 h-5 text-slate-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-slate-800">{user.name}</span>
                        <Badge className={`text-xs ${meta.badgeClass} border-0`}>{meta.label}</Badge>
                      </div>
                      <p className="text-xs text-slate-500">{user.email}</p>
                      <p className="text-xs text-slate-600 mt-1">{meta.desc}</p>
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center shrink-0">
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}

            <Button
              className="w-full mt-2 h-11"
              disabled={!selected}
              onClick={handleLogin}
            >
              Enter Dashboard
            </Button>

            <p className="text-center text-xs text-muted-foreground pt-1">
              This is a demo. No real authentication is performed.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
