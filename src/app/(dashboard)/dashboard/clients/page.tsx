"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useConvexUser } from "@/hooks/use-convex-user";
import type { OrganisationDoc } from "@/lib/convex-types";
import { format } from "date-fns";
import {
  Plus,
  Search,
  Building2,
  MoreHorizontal,
  Eye,
  Trash2,
  Loader2,
  Users,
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SECTORS = [
  "Construction",
  "Technology",
  "Food & Beverage",
  "Healthcare",
  "Education",
  "Housing",
  "Finance",
  "Manufacturing",
  "Retail",
  "Professional Services",
  "Public Sector",
  "Charity / VCSE",
  "Other",
];

const SIZES = [
  "Micro (1-9)",
  "Small (10-49)",
  "Medium (50-249)",
  "Large (250+)",
];

export default function ClientsPage() {
  const { userId, isLoading: userLoading } = useConvexUser();
  const organisations = useQuery(
    api.organisations.listByUser,
    userId ? { userId } : "skip"
  ) as OrganisationDoc[] | undefined;
  const createOrg = useMutation(api.organisations.create);
  const removeOrg = useMutation(api.organisations.remove);

  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    sector: "",
    size: "",
    website: "",
    address: "",
    contactName: "",
    contactEmail: "",
    contactTitle: "",
  });

  const isLoading = userLoading || organisations === undefined;
  const filtered = (organisations ?? []).filter((o) =>
    o.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreate = async () => {
    if (!userId || !form.name) return;
    setCreating(true);
    try {
      await createOrg({
        userId,
        name: form.name,
        sector: form.sector || undefined,
        size: form.size || undefined,
        website: form.website || undefined,
        address: form.address || undefined,
        contacts: form.contactName
          ? [
              {
                name: form.contactName,
                email: form.contactEmail || undefined,
                title: form.contactTitle || undefined,
                isPrimary: true,
              },
            ]
          : undefined,
      });
      setForm({ name: "", sector: "", size: "", website: "", address: "", contactName: "", contactEmail: "", contactTitle: "" });
      setDialogOpen(false);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Clients</h1>
          <p className="text-muted-foreground">
            Manage your client organisations
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger
            render={
              <Button className="bg-[#E8A020] text-white hover:bg-[#D4911C]" />
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Client
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Client</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Organisation Name *</Label>
                <Input
                  placeholder="e.g. Gingerbay Foods Ltd"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Sector</Label>
                  <Select value={form.sector} onValueChange={(v) => v && setForm({ ...form, sector: v })}>
                    <SelectTrigger><SelectValue placeholder="Select sector" /></SelectTrigger>
                    <SelectContent>
                      {SECTORS.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Size</Label>
                  <Select value={form.size} onValueChange={(v) => v && setForm({ ...form, size: v })}>
                    <SelectTrigger><SelectValue placeholder="Select size" /></SelectTrigger>
                    <SelectContent>
                      {SIZES.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input placeholder="https://..." value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
              </div>
              <div className="border-t pt-4">
                <p className="mb-3 text-sm font-medium">Primary Contact</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input placeholder="Contact name" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input placeholder="Job title" value={form.contactTitle} onChange={(e) => setForm({ ...form, contactTitle: e.target.value })} />
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  <Label>Email</Label>
                  <Input type="email" placeholder="email@company.com" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate} disabled={creating || !form.name} className="bg-[#E8A020] text-white hover:bg-[#D4911C]">
                  {creating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Add Client
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Clients</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search clients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-9"
              />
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
              <Building2 className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="mt-3 text-sm font-medium">
                {searchQuery ? "No clients match your search" : "No clients yet"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {searchQuery ? "Try a different search term" : "Add your first client organisation to get started."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organisation</TableHead>
                  <TableHead>Sector</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Primary Contact</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((org) => {
                  const primary = org.contacts?.find((c) => c.isPrimary);
                  return (
                    <TableRow key={org._id} className="group">
                      <TableCell>
                        <Link href={`/dashboard/clients/${org._id}`} className="font-medium hover:underline">
                          {org.name}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {org.sector ? <Badge variant="secondary">{org.sector}</Badge> : <span className="text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{org.size ?? "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{primary?.name ?? "—"}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(org.createdAt), "d MMM yyyy")}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger className="opacity-0 group-hover:opacity-100 inline-flex items-center justify-center rounded-md h-8 w-8 hover:bg-accent">
                            <MoreHorizontal className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => (window.location.href = `/dashboard/clients/${org._id}`)}>
                              <Eye className="mr-2 h-4 w-4" />View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={() => removeOrg({ organisationId: org._id as any })}>
                              <Trash2 className="mr-2 h-4 w-4" />Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
