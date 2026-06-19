"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface LeadsChartProps {
  data?: { month: string; new: number; assigned: number; converted: number }[];
  loading?: boolean;
}

export function LeadsChart({ data, loading }: LeadsChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Leads Pipeline</CardTitle>
        <CardDescription>Lead status breakdown by month</CardDescription>
      </CardHeader>
      <CardContent>
        {loading || !data ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
              />
              <Legend />
              <Bar dataKey="new" name="New" fill="#3b82f6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="assigned" name="Assigned" fill="#f59e0b" radius={[3, 3, 0, 0]} />
              <Bar dataKey="converted" name="Converted" fill="#10b981" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
