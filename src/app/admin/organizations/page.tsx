"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, Button, Input, Badge } from "@/components/ui";
import {
  Search,
  MoreVertical,
  CheckCircle,
  XCircle,
  Eye,
  Building2,
  ExternalLink,
  Trash2,
} from "lucide-react";
import Link from "next/link";

interface Organization {
  id: string;
  name: string;
  slug: string;
  email: string | null;
  websiteUrl: string | null;
  isVerified: boolean;
  createdAt: string;
  _count?: {
    hackathons: number;
    members: number;
  };
}

export default function AdminOrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchOrganizations();
  }, [page, verifiedFilter]);

  const fetchOrganizations = async () => {
    setIsLoading(true);
    try {
      // In production, this would fetch from the API
      setOrganizations([
        {
          id: "1",
          name: "Saudi Tech Organization",
          slug: "saudi-tech",
          email: "contact@sauditech.org",
          websiteUrl: "https://sauditech.org",
          isVerified: true,
          createdAt: new Date().toISOString(),
          _count: { hackathons: 5, members: 3 },
        },
        {
          id: "2",
          name: "Innovation Hub",
          slug: "innovation-hub",
          email: "hello@innovationhub.sa",
          websiteUrl: "https://innovationhub.sa",
          isVerified: false,
          createdAt: new Date().toISOString(),
          _count: { hackathons: 2, members: 2 },
        },
      ]);
      setTotalPages(1);
    } catch (error) {
      console.error("Failed to fetch organizations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (orgId: string, verified: boolean) => {
    try {
      // In production, this would update via the API
      setOrganizations((prev) =>
        prev.map((o) => (o.id === orgId ? { ...o, isVerified: verified } : o))
      );
    } catch (error) {
      console.error("Failed to update verification:", error);
    }
  };

  const handleDelete = async (orgId: string) => {
    if (!confirm("Are you sure you want to delete this organization? All associated hackathons will also be deleted.")) return;

    try {
      // In production, this would delete via the API
      setOrganizations((prev) => prev.filter((o) => o.id !== orgId));
    } catch (error) {
      console.error("Failed to delete organization:", error);
    }
  };

  const filteredOrganizations = organizations.filter((org) => {
    const matchesSearch = org.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVerified =
      verifiedFilter === "all" ||
      (verifiedFilter === "verified" && org.isVerified) ||
      (verifiedFilter === "unverified" && !org.isVerified);
    return matchesSearch && matchesVerified;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Organizations</h1>
        <p className="text-muted-foreground">
          Manage organizations and verify them
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search organizations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={verifiedFilter}
                onChange={(e) => setVerifiedFilter(e.target.value)}
                className="rounded-md border border-input px-3 py-2 text-sm"
              >
                <option value="all">All Status</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Organizations Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading organizations...
            </div>
          ) : filteredOrganizations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No organizations found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Organization
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Hackathons
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Members
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Created
                    </th>
                    <th className="text-right px-4 py-3 text-sm font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrganizations.map((org) => (
                    <tr key={org.id} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{org.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {org.email || org.websiteUrl || `/${org.slug}`}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {org.isVerified ? (
                          <Badge className="bg-emerald-100 text-emerald-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge className="bg-amber-100 text-amber-800">
                            Pending
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {org._count?.hackathons || 0}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {org._count?.members || 0}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {new Date(org.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <div className="relative group">
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                            <div className="absolute right-0 top-full mt-1 w-48 bg-background border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                              <div className="p-1">
                                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted">
                                  <Eye className="h-4 w-4" />
                                  View Details
                                </button>
                                {org.websiteUrl && (
                                  <a
                                    href={org.websiteUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted"
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                    Visit Website
                                  </a>
                                )}
                                <div className="h-px bg-border my-1" />
                                {!org.isVerified ? (
                                  <button
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted text-emerald-600"
                                    onClick={() => handleVerify(org.id, true)}
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                    Verify
                                  </button>
                                ) : (
                                  <button
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted text-amber-600"
                                    onClick={() => handleVerify(org.id, false)}
                                  >
                                    <XCircle className="h-4 w-4" />
                                    Revoke Verification
                                  </button>
                                )}
                                <button
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted text-destructive"
                                  onClick={() => handleDelete(org.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
