"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useConvexUser } from "@/hooks/use-convex-user";
import { format } from "date-fns";
import {
  BarChart3,
  Download,
  FileText,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { AuditDoc } from "@/lib/convex-types";

const ragLabels: Record<string, string> = {
  red: "Critical",
  amber: "Developing",
  green: "Strong",
  outstanding: "Outstanding",
};

export default function ReportsPage() {
  const { userId, isLoading: userLoading } = useConvexUser();
  const allAudits = useQuery(api.audits.listByUser, userId ? { userId } : "skip") as AuditDoc[] | undefined;
  const isLoading = userLoading || allAudits === undefined;

  const completedAudits =
    allAudits?.filter((a) => a.status === "completed") ?? [];

  const avgScore =
    completedAudits.length > 0
      ? Math.round(
          (completedAudits.reduce(
            (sum, a) => sum + (a.overallScore ?? 0),
            0
          ) /
            completedAudits.length) *
            10
        ) / 10
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">
            View and export completed audit reports
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-3xl font-bold text-[#1A3358]">
                  {completedAudits.length}
                </p>
                <p className="text-sm text-muted-foreground">
                  Reports generated
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-3xl font-bold text-[#E8A020]">{avgScore}</p>
                <p className="text-sm text-muted-foreground">Average score</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-3xl font-bold text-green-600">
                  {completedAudits.filter((a) => (a.overallScore ?? 0) >= 76)
                    .length}
                </p>
                <p className="text-sm text-muted-foreground">Strong or above</p>
              </CardContent>
            </Card>
          </div>

          {completedAudits.length === 0 ? (
            <div className="py-12 text-center">
              <FileText className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="mt-3 text-sm font-medium">No reports yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Complete an audit to generate a report.
              </p>
              <Link href="/dashboard/audits/new" className="mt-4 inline-block">
                <Button
                  size="sm"
                  className="bg-[#E8A020] text-white hover:bg-[#D4911C]"
                >
                  Start New Audit
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {completedAudits.map((audit) => (
                <Card key={audit._id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1A3358]/10">
                        <BarChart3 className="h-5 w-5 text-[#1A3358]" />
                      </div>
                      <div>
                        <p className="font-medium">{audit.organisationName}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>Full Audit</span>
                          <span>·</span>
                          <span>
                            {format(
                              new Date(audit.completedAt ?? audit.createdAt),
                              "d MMM yyyy"
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold">
                        {audit.overallScore ?? 0}/100
                      </span>
                      {audit.overallRag && (
                        <Badge
                          variant="secondary"
                          className={
                            audit.overallRag === "red"
                              ? "bg-red-100 text-red-700"
                              : audit.overallRag === "amber"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-green-100 text-green-700"
                          }
                        >
                          {ragLabels[audit.overallRag] ?? audit.overallRag}
                        </Badge>
                      )}
                      <Link
                        href={`/dashboard/audits/${audit._id}/report`}
                      >
                        <Button variant="outline" size="sm">
                          <Download className="mr-2 h-3 w-3" />
                          PDF
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
