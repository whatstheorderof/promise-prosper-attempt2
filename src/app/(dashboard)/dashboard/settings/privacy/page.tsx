"use client";

import { useState, useCallback } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useConvexUser } from "@/hooks/use-convex-user";
import {
  Shield,
  Download,
  Trash2,
  Clock,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  FileText,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface GdprRequestDoc {
  _id: string;
  type: "export" | "deletion";
  status: "pending" | "processing" | "completed";
  createdAt: number;
  completedAt?: number;
}

function statusBadge(status: GdprRequestDoc["status"]) {
  switch (status) {
    case "pending":
      return (
        <Badge variant="secondary" className="bg-amber-100 text-amber-700">
          <Clock className="mr-1 h-3 w-3" /> Pending
        </Badge>
      );
    case "processing":
      return (
        <Badge variant="secondary" className="bg-blue-100 text-blue-700">
          <Loader2 className="mr-1 h-3 w-3 animate-spin" /> Processing
        </Badge>
      );
    case "completed":
      return (
        <Badge variant="secondary" className="bg-green-100 text-green-700">
          <CheckCircle2 className="mr-1 h-3 w-3" /> Completed
        </Badge>
      );
  }
}

export default function PrivacyPage() {
  const { userId } = useConvexUser();
  const [deletionDialogOpen, setDeletionDialogOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const requestExport = useMutation(api.gdpr.requestExport);
  const requestDeletion = useMutation(api.gdpr.requestDeletion);
  const gdprRequests = useQuery(
    api.gdpr.getRequests,
    userId ? { userId } : "skip"
  ) as GdprRequestDoc[] | undefined;
  const exportData = useQuery(
    api.gdpr.exportUserData,
    userId && exporting ? { userId } : "skip"
  ) as Record<string, unknown> | undefined;

  const handleExport = useCallback(async () => {
    if (!userId) return;
    setExporting(true);
    await requestExport({ userId });
  }, [userId, requestExport]);

  const triggerDownload = useCallback(() => {
    if (!exportData) return;
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `promise-prosper-data-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExporting(false);
  }, [exportData]);

  const handleDeletion = useCallback(async () => {
    if (!userId) return;
    await requestDeletion({ userId });
    setDeletionDialogOpen(false);
  }, [userId, requestDeletion]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Privacy & Data</h1>
        <p className="text-muted-foreground">
          Manage your data and privacy preferences under UK GDPR
        </p>
      </div>

      {/* Privacy Policy */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#1A3358]" />
            Privacy Policy
          </CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none text-muted-foreground">
          <p>
            <strong className="text-foreground">The Heaven Company</strong>{" "}
            (&ldquo;we&rdquo;, &ldquo;us&rdquo;) is committed to protecting
            your personal data in accordance with the{" "}
            <strong className="text-foreground">UK General Data Protection Regulation (UK GDPR)</strong>{" "}
            and the Data Protection Act 2018.
          </p>
          <p>
            We collect and process the following categories of personal data
            through the PROMISE | PROSPER platform:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Account information (name, email address, organisation)</li>
            <li>Audit data (responses, scores, uploaded evidence)</li>
            <li>Usage analytics (page views, feature usage for improvement)</li>
          </ul>
          <p>
            <strong className="text-foreground">Legal basis:</strong> We process
            your data based on contractual necessity (to provide the audit
            service) and legitimate interest (to improve our platform). We do
            not sell your personal data to third parties.
          </p>
          <p>
            <strong className="text-foreground">Data retention:</strong> Your
            data is retained for the duration of your account. Audit records may
            be retained for up to 7 years for compliance purposes. You may
            request deletion at any time.
          </p>
          <p>
            <strong className="text-foreground">Data transfers:</strong> Data
            may be processed by our cloud providers (Convex, Vercel) which
            employ appropriate safeguards for international transfers.
          </p>
          <p>
            For questions, contact our Data Protection Officer at{" "}
            <a href="mailto:privacy@theheavencompany.com" className="text-[#1A3358] underline">
              privacy@theheavencompany.com
            </a>.
          </p>
        </CardContent>
      </Card>

      {/* Data Rights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#1A3358]" />
            Your Data Rights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            Under UK GDPR, you have the right to access, export, and request
            deletion of your personal data. Use the buttons below to exercise
            these rights.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={handleExport}
              disabled={!userId || exporting}
              className="bg-[#1A3358] text-white hover:bg-[#1A3358]/90"
            >
              {exporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Preparing Export...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Request Data Export
                </>
              )}
            </Button>

            {exporting && exportData && (
              <Button
                onClick={triggerDownload}
                className="bg-[#E8A020] text-white hover:bg-[#D4911C]"
              >
                <Download className="mr-2 h-4 w-4" />
                Download JSON
              </Button>
            )}

            <Button
              variant="outline"
              className="border-red-300 text-red-600 hover:bg-red-50"
              onClick={() => setDeletionDialogOpen(true)}
              disabled={!userId}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Request Account Deletion
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Request History */}
      <Card>
        <CardHeader>
          <CardTitle>Request History</CardTitle>
        </CardHeader>
        <CardContent>
          {!gdprRequests || gdprRequests.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No data requests have been made yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 font-medium">Type</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium">Requested</th>
                    <th className="pb-2 font-medium">Completed</th>
                  </tr>
                </thead>
                <tbody>
                  {gdprRequests.map((req) => (
                    <tr key={req._id} className="border-b last:border-0">
                      <td className="py-3 capitalize">{req.type}</td>
                      <td className="py-3">{statusBadge(req.status)}</td>
                      <td className="py-3 text-muted-foreground">
                        {new Date(req.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {req.completedAt
                          ? new Date(req.completedAt).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Deletion Confirmation Dialog */}
      <Dialog open={deletionDialogOpen} onOpenChange={setDeletionDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Delete Your Account
            </DialogTitle>
            <DialogDescription>
              This action is <strong>irreversible</strong>. All your data will
              be permanently deleted, including:
            </DialogDescription>
          </DialogHeader>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Your account and profile information</li>
            <li>All audits, responses, and scores</li>
            <li>Uploaded evidence and documents</li>
            <li>Generated reports and action plans</li>
          </ul>
          <p className="text-sm font-medium text-red-600">
            This cannot be undone. Are you sure you want to proceed?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeletionDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={handleDeletion}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Yes, Delete My Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
