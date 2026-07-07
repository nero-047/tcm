"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getSummary, getActivities } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building2, DollarSign, CheckSquare } from "lucide-react";

const cards = [
  { label: "Contacts", key: "contacts" as const, icon: Users, color: "text-blue-600" },
  { label: "Companies", key: "companies" as const, icon: Building2, color: "text-orange-600" },
  { label: "Deals", key: "deals" as const, icon: DollarSign, color: "text-green-600" },
  { label: "Tasks", key: "tasks" as const, icon: CheckSquare, color: "text-purple-600" },
];

export default function DashboardPage() {
  const params = useParams<{ tenantSlug: string }>();
  const slug = params.tenantSlug;

  const { data: summary } = useQuery({
    queryKey: ["summary", slug],
    queryFn: () => getSummary(slug),
  });

  const { data: activities } = useQuery({
    queryKey: ["activities", slug],
    queryFn: () => getActivities(slug),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.key}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {c.label}
                </CardTitle>
                <Icon className={`h-5 w-5 ${c.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{summary?.[c.key] ?? "—"}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {!activities?.length ? (
            <p className="text-sm text-muted-foreground">No recent activity.</p>
          ) : (
            <div className="space-y-3">
              {activities.map((a) => (
                <div key={a.id} className="flex items-center gap-3 text-sm">
                  <span className="capitalize rounded bg-muted px-2 py-0.5 text-xs font-medium">
                    {a.type}
                  </span>
                  <span>{a.description}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {new Date(a.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
