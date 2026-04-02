"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useConvexUser } from "@/hooks/use-convex-user";
import {
  ClipboardCheck,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  BarChart3,
  FileText,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";
import type { AuditDoc } from "@/lib/convex-types";

const ragColors: Record<string, string> = {
  red: "bg-red-500",
  amber: "bg-amber-500",
  green: "bg-green-500",
  outstanding: "bg-green-600",
};

const statusLabels: Record<string, { label: string; variant: "secondary" | "default" }> = {
  draft: { label: "Draft", variant: "secondary" },
  in_progress: { label: "In Progress", variant: "default" },
  completed: { label: "Completed", variant: "default" },
  archived: { label: "Archived", variant: "secondary" },
};

function StatSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="animate-pulse space-y-3">
          <div className="h-4 w-24 rounded bg-muted" />
          <div className="h-8 w-16 rounded bg-muted" />
          <div className="h-2 w-32 rounded bg-muted" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { userId, isLoading: userLoading } = useConvexUser();
  const audits = useQuery(api.audits.listByUser, userId ? { userId } : "skip") as AuditDoc[] | undefined;
  const isLoading = userLoading || audits === undefined;

  const totalAudits = audits?.length ?? 0;
  const inProgress = audits?.filter((a) => a.status === "in_progress").length ?? 0;
  const completed = audits?.filter((a) => a.status === "completed") ?? [];
  const completedCount = completed.length;
  const avgScore =
    completedCount > 0
      ? Math.round(
          (completed.reduce((sum, a) => sum + (a.overallScore ?? 0), 0) /
            completedCount) *
            10
        ) / 10
      : 0;

  const scoreDistribution = {
    outstanding: completed.filter((a) => (a.overallScore ?? 0) >= 91).length,
    strong: completed.filter((a) => (a.overallScore ?? 0) >= 76 && (a.overallScore ?? 0) <= 90).length,
    developing_high: completed.filter((a) => (a.overallScore ?? 0) >= 56 && (a.overallScore ?? 0) <= 75).length,
    developing_low: completed.filter((a) => (a.overallScore ?? 0) >= 31 && (a.overallScore ?? 0) <= 55).length,
    critical: completed.filter((a) => (a.overallScore ?? 0) <= 30).length,
  };

  const recentAudits = audits?.slice(0, 5) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Your social value audit overview
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatSkeleton />
          <StatSkeleton />
          <StatSkeleton />
          <StatSkeleton />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Audits</p>
                  <p className="mt-1 text-3xl font-bold">{totalAudits}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1A3358]/10">
                  <ClipboardCheck className="h-6 w-6 text-[#1A3358]" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                  <p className="mt-1 text-3xl font-bold">{inProgress}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100">
                  <Clock className="h-6 w-6 text-amber-600" />
                </div>
              </div>
              <Progress
                value={totalAudits > 0 ? (inProgress / totalAudits) * 100 : 0}
                className="mt-3 h-1.5"
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="mt-1 text-3xl font-bold">{completedCount}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                </div>
              </div>
              {completedCount > 0 && (
                <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                  <span>Avg score: {avgScore}/100</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Drafts</p>
                  <p className="mt-1 text-3xl font-bold">
                    {audits?.filter((a) => a.status === "draft").length ?? 0}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
                  <FileText className="h-6 w-6 text-gray-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Audits</CardTitle>
              <Link href="/dashboard/audits">
                <Button variant="ghost" size="sm">
                  View all <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : recentAudits.length === 0 ? (
                <div className="py-8 text-center">
                  <ClipboardCheck className="mx-auto h-10 w-10 text-muted-foreground/40" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    No audits yet. Create your first audit to get started.
                  </p>
                  <Link href="/dashboard/audits/new" className="mt-3 inline-block">
                    <Button size="sm" className="bg-[#E8A020] text-white hover:bg-[#D4911C]">
                      <Plus className="mr-2 h-3 w-3" />
                      New Audit
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentAudits.map((audit) => (
                    <Link
                      key={audit._id}
                      href={`/dashboard/audits/${audit._id}`}
                      className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-4">
                        {audit.overallRag ? (
                          <div className={`h-3 w-3 rounded-full ${ragColors[audit.overallRag] ?? "bg-gray-300"}`} />
                        ) : (
                          <div className="h-3 w-3 rounded-full bg-gray-300" />
                        )}
                        <div>
                          <p className="font-medium">{audit.organisationName}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(audit.createdAt), "d MMM yyyy")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {audit.overallScore != null && (
                          <span className="text-sm font-semibold">
                            {audit.overallScore}/100
                          </span>
                        )}
                        <Badge
                          variant={statusLabels[audit.status]?.variant ?? "secondary"}
                          className={
                            audit.status === "completed"
                              ? "bg-green-100 text-green-700"
                              : audit.status === "in_progress"
                                ? "bg-amber-100 text-amber-700"
                                : ""
                          }
                        >
                          {statusLabels[audit.status]?.label ?? audit.status}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/dashboard/audits/new">
                <Button className="w-full justify-start bg-[#E8A020] text-white hover:bg-[#D4911C]">
                  <Plus className="mr-2 h-4 w-4" />
                  New Audit
                </Button>
              </Link>
              <Link href="/dashboard/reports">
                <Button variant="outline" className="w-full justify-start">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  View Reports
                </Button>
              </Link>
              <Link href="/dashboard/help">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="mr-2 h-4 w-4" />
                  Framework Guide
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Score Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { label: "Outstanding (91–100)", count: scoreDistribution.outstanding, color: "bg-green-600" },
                  { label: "Strong (76–90)", count: scoreDistribution.strong, color: "bg-green-500" },
                  { label: "Developing (56–75)", count: scoreDistribution.developing_high, color: "bg-amber-500" },
                  { label: "Developing (31–55)", count: scoreDistribution.developing_low, color: "bg-amber-400" },
                  { label: "Critical (0–30)", count: scoreDistribution.critical, color: "bg-red-500" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                      <span className="text-muted-foreground">{item.label}</span>
                    </div>
                    <span className="font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
