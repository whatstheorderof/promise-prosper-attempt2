"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useConvexUser } from "@/hooks/use-convex-user";
import { format } from "date-fns";
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Trash2,
  FileDown,
  ArrowUpDown,
  ClipboardCheck,
  Loader2,
  Copy,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Id } from "@convex/_generated/dataModel";
import type { AuditDoc } from "@/lib/convex-types";

const ragColors: Record<string, string> = {
  red: "bg-red-500",
  amber: "bg-amber-500",
  green: "bg-green-500",
  outstanding: "bg-green-600",
};

const ragLabels: Record<string, string> = {
  red: "Critical",
  amber: "Developing",
  green: "Strong",
  outstanding: "Outstanding",
};

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-gray-100 text-gray-700" },
  in_progress: { label: "In Progress", className: "bg-amber-100 text-amber-700" },
  completed: { label: "Completed", className: "bg-green-100 text-green-700" },
  archived: { label: "Archived", className: "bg-gray-100 text-gray-500" },
};

export default function AuditsPage() {
  const { userId, isLoading: userLoading } = useConvexUser();
  const audits = useQuery(api.audits.listByUser, userId ? { userId } : "skip") as AuditDoc[] | undefined;
  const removeAudit = useMutation(api.audits.remove);
  const cloneAudit = useMutation(api.audits.clone);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [cloningId, setCloningId] = useState<string | null>(null);

  const isLoading = userLoading || audits === undefined;

  const filtered = (audits ?? []).filter((a) =>
    a.organisationName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (auditId: Id<"audits">) => {
    setDeletingId(auditId);
    try {
      await removeAudit({ auditId });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Audits</h1>
          <p className="text-muted-foreground">
            Manage your social value audits
          </p>
        </div>
        <Link href="/dashboard/audits/new">
          <Button className="bg-[#E8A020] text-white hover:bg-[#D4911C]">
            <Plus className="mr-2 h-4 w-4" />
            New Audit
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>All Audits</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search organisations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64 pl-9"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center">
              <ClipboardCheck className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="mt-3 text-sm font-medium">
                {searchQuery ? "No audits match your search" : "No audits yet"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {searchQuery
                  ? "Try a different search term"
                  : "Create your first PROMISE | PROSPER audit to get started."}
              </p>
              {!searchQuery && (
                <Link href="/dashboard/audits/new" className="mt-4 inline-block">
                  <Button size="sm" className="bg-[#E8A020] text-white hover:bg-[#D4911C]">
                    <Plus className="mr-2 h-3 w-3" />
                    New Audit
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8" />
                  <TableHead>Organisation</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>RAG</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((audit) => (
                  <TableRow key={audit._id} className="group">
                    <TableCell>
                      {audit.overallRag ? (
                        <div className={`h-2.5 w-2.5 rounded-full ${ragColors[audit.overallRag] ?? "bg-gray-200"}`} />
                      ) : (
                        <div className="h-2.5 w-2.5 rounded-full bg-gray-200" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/dashboard/audits/${audit._id}`}
                        className="font-medium hover:underline"
                      >
                        {audit.organisationName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {audit.version ? `v${audit.version}` : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {audit.contactName}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={statusConfig[audit.status]?.className ?? ""}
                        variant="secondary"
                      >
                        {statusConfig[audit.status]?.label ?? audit.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {audit.overallScore != null ? (
                        <span className="font-semibold">{audit.overallScore}/100</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {audit.overallRag ? (
                        <Badge
                          className={
                            audit.overallRag === "red"
                              ? "bg-red-100 text-red-700"
                              : audit.overallRag === "amber"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-green-100 text-green-700"
                          }
                          variant="secondary"
                        >
                          {ragLabels[audit.overallRag] ?? audit.overallRag}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(audit.createdAt), "d MMM yyyy")}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="opacity-0 group-hover:opacity-100 inline-flex items-center justify-center rounded-md h-8 w-8 hover:bg-accent hover:text-accent-foreground">
                          <MoreHorizontal className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => (window.location.href = `/dashboard/audits/${audit._id}`)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Audit
                          </DropdownMenuItem>
                          {audit.status === "completed" && (
                            <DropdownMenuItem
                              onClick={() => (window.location.href = `/dashboard/audits/${audit._id}/report`)}
                            >
                              <FileDown className="mr-2 h-4 w-4" />
                              Export PDF
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            disabled={cloningId === audit._id}
                            onClick={async () => {
                              if (!userId) return;
                              setCloningId(audit._id);
                              try {
                                const newId = await cloneAudit({
                                  auditId: audit._id as any,
                                  userId: userId!,
                                });
                                window.location.href = `/dashboard/audits/${newId}`;
                              } finally {
                                setCloningId(null);
                              }
                            }}
                          >
                            <Copy className="mr-2 h-4 w-4" />
                            {cloningId === audit._id ? "Cloning..." : "Clone"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-600"
                            disabled={deletingId === audit._id}
                            onClick={() => handleDelete(audit._id as Id<"audits">)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            {deletingId === audit._id ? "Deleting..." : "Delete"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
