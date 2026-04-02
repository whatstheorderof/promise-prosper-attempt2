"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useConvexUser } from "@/hooks/use-convex-user";
import { usePlanLimits } from "@/hooks/use-plan-limits";
import { UpgradePrompt } from "@/components/upgrade-prompt";
import { ArrowRight, Building2, User, Mail, Briefcase, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OrganisationDoc } from "@/lib/convex-types";

export default function NewAuditPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orgParam = searchParams.get("org");
  const { userId, isLoading: userLoading } = useConvexUser();
  const { plan, canCreateAudit, auditsRemaining, isLoading: planLoading } = usePlanLimits();
  const createAudit = useMutation(api.audits.create);
  const organisations = useQuery(
    api.organisations.listByUser,
    userId ? { userId } : "skip"
  ) as OrganisationDoc[] | undefined;

  const [isCreating, setIsCreating] = useState(false);
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [organisationId, setOrganisationId] = useState<string | undefined>(undefined);
  const [formData, setFormData] = useState({
    organisationName: "",
    contactName: "",
    contactEmail: "",
    contactTitle: "",
    notes: "",
  });

  useEffect(() => {
    if (!orgParam || !organisations) return;
    const org = organisations.find((o) => o._id === orgParam);
    if (!org) return;
    setSelectedClient(org._id);
    setOrganisationId(org._id);
    const primary = org.contacts?.find((c) => c.isPrimary) ?? org.contacts?.[0];
    setFormData((prev) => ({
      ...prev,
      organisationName: org.name,
      contactName: primary?.name ?? prev.contactName,
      contactEmail: primary?.email ?? prev.contactEmail,
      contactTitle: primary?.title ?? prev.contactTitle,
    }));
  }, [orgParam, organisations]);

  const handleClientChange = (value: string | null) => {
    if (!value) return;
    setSelectedClient(value);
    if (value === "new") {
      setOrganisationId(undefined);
      setFormData((prev) => ({
        ...prev,
        organisationName: "",
        contactName: "",
        contactEmail: "",
        contactTitle: "",
      }));
      return;
    }
    const org = organisations?.find((o) => o._id === value);
    if (!org) return;
    setOrganisationId(org._id);
    const primary = org.contacts?.find((c) => c.isPrimary) ?? org.contacts?.[0];
    setFormData((prev) => ({
      ...prev,
      organisationName: org.name,
      contactName: primary?.name ?? "",
      contactEmail: primary?.email ?? "",
      contactTitle: primary?.title ?? "",
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setIsCreating(true);
    try {
      const auditId = await createAudit({
        userId,
        organisationId: organisationId as any,
        organisationName: formData.organisationName,
        contactName: formData.contactName,
        contactEmail: formData.contactEmail || undefined,
        contactTitle: formData.contactTitle || undefined,
      });
      router.push(`/dashboard/audits/${auditId}`);
    } catch (error) {
      console.error("Failed to create audit:", error);
      setIsCreating(false);
    }
  };

  if (!planLoading && !canCreateAudit) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New Audit</h1>
          <p className="text-muted-foreground">
            Create a new PROMISE | PROSPER Social Value Audit
          </p>
        </div>
        <UpgradePrompt
          feature="audits"
          description="Upgrade to Pro for up to 50 audits, branded PDF reports, full TOMS mapping, and more."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New Audit</h1>
          <p className="text-muted-foreground">
            Create a new PROMISE | PROSPER Social Value Audit
          </p>
        </div>
        {plan === "free" && auditsRemaining <= 3 && !planLoading && (
          <Badge variant="secondary" className="bg-amber-100 text-amber-700">
            {auditsRemaining} audit{auditsRemaining !== 1 ? "s" : ""} remaining on Free plan
          </Badge>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Organisation Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {organisations && organisations.length > 0 && (
                <div className="space-y-2">
                  <Label>Select Client</Label>
                  <Select value={selectedClient} onValueChange={handleClientChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose an existing client or create new" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New Organisation</SelectItem>
                      {organisations.map((org) => (
                        <SelectItem key={org._id} value={org._id}>
                          {org.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="org">Organisation Name *</Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="org"
                    placeholder="e.g. Gingerbay Foods Ltd"
                    value={formData.organisationName}
                    onChange={(e) =>
                      setFormData({ ...formData, organisationName: e.target.value })
                    }
                    className="pl-9"
                    required
                    disabled={isCreating}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact">Contact Name *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="contact"
                      placeholder="e.g. Hartley Jones"
                      value={formData.contactName}
                      onChange={(e) =>
                        setFormData({ ...formData, contactName: e.target.value })
                      }
                      className="pl-9"
                      required
                      disabled={isCreating}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Job Title</Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="title"
                      placeholder="e.g. Managing Director"
                      value={formData.contactTitle}
                      onChange={(e) =>
                        setFormData({ ...formData, contactTitle: e.target.value })
                      }
                      className="pl-9"
                      disabled={isCreating}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Contact Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="e.g. hartley@gingerbay.co.uk"
                    value={formData.contactEmail}
                    onChange={(e) =>
                      setFormData({ ...formData, contactEmail: e.target.value })
                    }
                    className="pl-9"
                    disabled={isCreating}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Any additional context about this audit..."
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows={3}
                  disabled={isCreating}
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t pt-6">
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.back()}
                disabled={isCreating}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-[#E8A020] text-white hover:bg-[#D4911C]"
                disabled={isCreating || userLoading || !userId}
              >
                {isCreating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    Start Audit <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-[#1A3358]/20 bg-[#1A3358]/5">
        <CardContent className="p-6">
          <h3 className="font-semibold text-[#1A3358]">What to expect</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            This Social Value Audit provides a structured assessment of your
            organisation&apos;s social value activities, commitments and readiness.
            It is designed for private sector businesses, social enterprises and
            those in the wider business community wishing to demonstrate, measure
            and improve their social impact — whether to meet procurement
            requirements, strengthen stakeholder relationships, or embed
            responsible business practice.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            You&apos;ll be guided through the{" "}
            <span className="whitespace-nowrap">PROMISE | PROSPER THC 7-Stage Model</span>:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              "Promise",
              "Reason",
              "Obligations",
              "Strategy",
              "People & Proof",
              "Engage",
              "Realism",
            ].map((stage) => (
              <span
                key={stage}
                className="rounded-full bg-[#1A3358]/10 px-3 py-1 text-xs font-medium text-[#1A3358]"
              >
                {stage}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Each stage includes guided questions with scoring (0–10). Your answers
            map automatically to the National TOMS and UK Gov PPN 002 frameworks.
          </p>

          <div className="mt-6">
            <h4 className="border-b-2 border-[#1A3358] pb-2 text-sm font-bold text-[#1A3358]">
              Framework Reference Summary
            </h4>
            <div className="mt-3 overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#1A3358] text-white">
                    <th className="border border-border px-3 py-2.5 font-semibold">
                      Framework
                    </th>
                    <th className="border border-border px-3 py-2.5 font-semibold">
                      Structure
                    </th>
                    <th className="border border-border px-3 py-2.5 font-semibold">
                      Application
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-background">
                  <tr>
                    <td className="border border-border bg-green-100 px-3 py-2.5 font-semibold text-green-900 align-top">
                      National TOMS
                    </td>
                    <td className="border border-border px-3 py-2.5 align-top text-muted-foreground">
                      5 Themes (Work, Economy, Community, Planet, Innovation) · 28
                      Outcomes · 147 Measures · Financial proxy values (SV£) · Backed
                      by 17 official govt data sources
                    </td>
                    <td className="border border-border px-3 py-2.5 align-top text-muted-foreground">
                      Measure and report social value across all contract types.
                      Assigns monetary value to activities.
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-border bg-purple-100 px-3 py-2.5 font-semibold text-purple-900 align-top">
                      UK Gov PPN 002
                    </td>
                    <td className="border border-border px-3 py-2.5 align-top text-muted-foreground">
                      5 Government Missions · 8 Policy Outcomes · 17 Model Award
                      Criteria (MACs) · 33 Standard Reporting Metrics · Min 10%
                      weighting in tenders
                    </td>
                    <td className="border border-border px-3 py-2.5 align-top text-muted-foreground">
                      Mandatory for central government procurement from 1 October
                      2025. Governs how social value is scored in bids.
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-border bg-blue-100 px-3 py-2.5 align-top font-semibold leading-tight text-blue-900">
                      <span className="block">PROMISE | PROSPER</span>
                      <span className="block">THC 7-Stage Model</span>
                    </td>
                    <td className="border border-border px-3 py-2.5 align-top text-muted-foreground">
                      Promise · Reason · Obligations · Strategy · People &amp; Proof ·
                      Engage · Realism
                    </td>
                    <td className="border border-border px-3 py-2.5 align-top text-muted-foreground">
                      Practical business-facing model ensuring social value is embedded
                      in operations, not bolted on.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
