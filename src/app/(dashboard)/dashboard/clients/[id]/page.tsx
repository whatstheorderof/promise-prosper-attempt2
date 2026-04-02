"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { OrganisationDoc, AuditDoc } from "@/lib/convex-types";
import type { Id } from "@convex/_generated/dataModel";
import { format } from "date-fns";
import {
  ArrowLeft,
  Building2,
  Globe,
  MapPin,
  Users,
  ClipboardCheck,
  TrendingUp,
  Plus,
  Loader2,
  Mail,
  Briefcase,
  Phone,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";

const ragColors: Record<string, string> = {
  red: "bg-red-500",
  amber: "bg-amber-500",
  green: "bg-green-500",
  outstanding: "bg-green-600",
};

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-gray-100 text-gray-700" },
  in_progress: { label: "In Progress", className: "bg-amber-100 text-amber-700" },
  completed: { label: "Completed", className: "bg-green-100 text-green-700" },
  archived: { label: "Archived", className: "bg-gray-100 text-gray-500" },
};

export default function ClientProfilePage() {
  const params = useParams();
  const router = useRouter();
  const organisationId = params.id as Id<"organisations">;

  const organisation = useQuery(api.organisations.getById, { organisationId }) as OrganisationDoc | null | undefined;
  const audits = useQuery(api.organisations.getAudits, { organisationId }) as AuditDoc[] | undefined;

  if (organisation === undefined || audits === undefined) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (organisation === null) {
    return (
      <div className="py-24 text-center">
        <p className="text-lg font-medium">Client not found</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/dashboard/clients")}>
          Back to Clients
        </Button>
      </div>
    );
  }

  const completedAudits = audits.filter((a) => a.status === "completed");
  const latestScore = completedAudits[0]?.overallScore ?? null;
  const avgScore = completedAudits.length > 0
    ? Math.round(completedAudits.reduce((sum, a) => sum + (a.overallScore ?? 0), 0) / completedAudits.length * 10) / 10
    : null;

  const scoreHistory = completedAudits
    .slice()
    .reverse()
    .map((a, i) => ({ version: a.version ?? i + 1, score: a.overallScore ?? 0, date: a.completedAt ?? a.createdAt }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard/clients")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{organisation.name}</h1>
          <div className="flex items-center gap-3 mt-1">
            {organisation.sector && <Badge variant="secondary">{organisation.sector}</Badge>}
            {organisation.size && <span className="text-sm text-muted-foreground">{organisation.size}</span>}
          </div>
        </div>
        <Link href={`/dashboard/audits/new?org=${organisationId}`}>
          <Button className="bg-[#E8A020] text-white hover:bg-[#D4911C]">
            <Plus className="mr-2 h-4 w-4" />New Audit
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Audits</p>
                <p className="mt-1 text-3xl font-bold">{audits.length}</p>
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
                <p className="text-sm text-muted-foreground">Latest Score</p>
                <p className="mt-1 text-3xl font-bold">{latestScore !== null ? `${latestScore}` : "—"}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100">
                <TrendingUp className="h-6 w-6 text-amber-600" />
              </div>
            </div>
            {latestScore !== null && <p className="mt-2 text-xs text-muted-foreground">/100</p>}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Average Score</p>
                <p className="mt-1 text-3xl font-bold">{avgScore !== null ? `${avgScore}` : "—"}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="mt-1 text-3xl font-bold">{completedAudits.length}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100">
                <ClipboardCheck className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {scoreHistory.length > 1 && (
            <Card>
              <CardHeader><CardTitle>Score History</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {scoreHistory.map((s) => (
                    <div key={s.version} className="flex items-center gap-4">
                      <span className="w-8 text-sm font-medium text-muted-foreground">v{s.version}</span>
                      <div className="flex-1">
                        <Progress value={s.score} className="h-3" />
                      </div>
                      <span className="w-16 text-right text-sm font-semibold">{s.score}/100</span>
                      <span className="w-24 text-right text-xs text-muted-foreground">
                        {format(new Date(s.date), "d MMM yyyy")}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Audit History</CardTitle>
                <Link href={`/dashboard/audits/new?org=${organisationId}`}>
                  <Button size="sm" variant="outline"><Plus className="mr-2 h-3 w-3" />New Audit</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {audits.length === 0 ? (
                <div className="py-8 text-center">
                  <ClipboardCheck className="mx-auto h-8 w-8 text-muted-foreground/40" />
                  <p className="mt-2 text-sm text-muted-foreground">No audits yet for this client.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {audits.map((audit) => (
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
                          <div className="flex items-center gap-2">
                            <p className="font-medium">Audit v{audit.version ?? 1}</p>
                            <Badge className={statusConfig[audit.status]?.className ?? ""} variant="secondary">
                              {statusConfig[audit.status]?.label ?? audit.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(audit.createdAt), "d MMM yyyy")}
                          </p>
                        </div>
                      </div>
                      {audit.overallScore != null && (
                        <span className="text-sm font-semibold">{audit.overallScore}/100</span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Organisation Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              {organisation.website && (
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <a href={organisation.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {organisation.website.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              )}
              {organisation.address && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{organisation.address}</span>
                </div>
              )}
              {organisation.notes && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs text-muted-foreground mb-1">Notes</p>
                  <p>{organisation.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {organisation.contacts && organisation.contacts.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-sm">Contacts</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {organisation.contacts.map((contact, i) => (
                  <div key={i} className="space-y-1 text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="h-3 w-3 text-muted-foreground" />
                      <span className="font-medium">{contact.name}</span>
                      {contact.isPrimary && <Badge variant="secondary" className="text-[10px]">Primary</Badge>}
                    </div>
                    {contact.title && (
                      <div className="flex items-center gap-2 pl-5 text-muted-foreground">
                        <Briefcase className="h-3 w-3" />{contact.title}
                      </div>
                    )}
                    {contact.email && (
                      <div className="flex items-center gap-2 pl-5 text-muted-foreground">
                        <Mail className="h-3 w-3" />{contact.email}
                      </div>
                    )}
                    {contact.phone && (
                      <div className="flex items-center gap-2 pl-5 text-muted-foreground">
                        <Phone className="h-3 w-3" />{contact.phone}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
