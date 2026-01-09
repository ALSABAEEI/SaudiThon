"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, Button, Input, Badge } from "@/components/ui";
import {
  Search,
  MoreVertical,
  CheckCircle,
  XCircle,
  Eye,
  ExternalLink,
  Trash2,
  Clock,
} from "lucide-react";
import Link from "next/link";

interface Hackathon {
  id: string;
  title: string;
  slug: string;
  status: string;
  startDate: string;
  endDate: string;
  organization: {
    name: string;
    isVerified: boolean;
  };
  createdAt: string;
}

const statusColors: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-800",
  PENDING_REVIEW: "bg-amber-100 text-amber-800",
  PUBLISHED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",
  COMPLETED: "bg-blue-100 text-blue-800",
};

export default function AdminHackathonsPage() {
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchHackathons();
  }, [page, statusFilter]);

  const fetchHackathons = async () => {
    setIsLoading(true);
    try {
      // In production, this would fetch from the API
      setHackathons([
        {
          id: "1",
          title: "Saudi AI Hackathon 2026",
          slug: "saudi-ai-hackathon-2026",
          status: "PUBLISHED",
          startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date(Date.now() + 32 * 24 * 60 * 60 * 1000).toISOString(),
          organization: { name: "Saudi Tech Org", isVerified: true },
          createdAt: new Date().toISOString(),
        },
        {
          id: "2",
          title: "Vision 2030 Innovation Challenge",
          slug: "vision-2030-challenge",
          status: "PENDING_REVIEW",
          startDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date(Date.now() + 62 * 24 * 60 * 60 * 1000).toISOString(),
          organization: { name: "Innovation Hub", isVerified: false },
          createdAt: new Date().toISOString(),
        },
        {
          id: "3",
          title: "Green Tech Hackathon",
          slug: "green-tech-hackathon",
          status: "DRAFT",
          startDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date(Date.now() + 92 * 24 * 60 * 60 * 1000).toISOString(),
          organization: { name: "Eco Saudi", isVerified: true },
          createdAt: new Date().toISOString(),
        },
      ]);
      setTotalPages(1);
    } catch (error) {
      console.error("Failed to fetch hackathons:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (hackathonId: string, newStatus: string) => {
    try {
      // In production, this would update via the API
      setHackathons((prev) =>
        prev.map((h) => (h.id === hackathonId ? { ...h, status: newStatus } : h))
      );
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const handleDelete = async (hackathonId: string) => {
    if (!confirm("Are you sure you want to delete this hackathon?")) return;

    try {
      // In production, this would delete via the API
      setHackathons((prev) => prev.filter((h) => h.id !== hackathonId));
    } catch (error) {
      console.error("Failed to delete hackathon:", error);
    }
  };

  const filteredHackathons = hackathons.filter((hackathon) => {
    const matchesSearch = hackathon.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || hackathon.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Hackathons</h1>
        <p className="text-muted-foreground">
          Review and manage hackathon submissions
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Total", count: hackathons.length, color: "text-blue-500" },
          {
            label: "Pending Review",
            count: hackathons.filter((h) => h.status === "PENDING_REVIEW").length,
            color: "text-amber-500",
          },
          {
            label: "Published",
            count: hackathons.filter((h) => h.status === "PUBLISHED").length,
            color: "text-emerald-500",
          },
          {
            label: "Draft",
            count: hackathons.filter((h) => h.status === "DRAFT").length,
            color: "text-gray-500",
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 text-center">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.count}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search hackathons..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-md border border-input px-3 py-2 text-sm"
              >
                <option value="all">All Status</option>
                <option value="DRAFT">Draft</option>
                <option value="PENDING_REVIEW">Pending Review</option>
                <option value="PUBLISHED">Published</option>
                <option value="CANCELLED">Cancelled</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hackathons Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading hackathons...
            </div>
          ) : filteredHackathons.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No hackathons found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Hackathon
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Organization
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Dates
                    </th>
                    <th className="text-right px-4 py-3 text-sm font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHackathons.map((hackathon) => (
                    <tr key={hackathon.id} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium">{hackathon.title}</p>
                          <p className="text-sm text-muted-foreground">
                            /{hackathon.slug}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span>{hackathon.organization.name}</span>
                          {hackathon.organization.isVerified && (
                            <CheckCircle className="h-4 w-4 text-emerald-500" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={statusColors[hackathon.status]}>
                          {hackathon.status.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {new Date(hackathon.startDate).toLocaleDateString()} -{" "}
                        {new Date(hackathon.endDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <div className="relative group">
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                            <div className="absolute right-0 top-full mt-1 w-48 bg-background border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                              <div className="p-1">
                                <Link
                                  href={`/hackathons/${hackathon.slug}`}
                                  target="_blank"
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted"
                                >
                                  <Eye className="h-4 w-4" />
                                  Preview
                                </Link>
                                <div className="h-px bg-border my-1" />
                                {hackathon.status === "PENDING_REVIEW" && (
                                  <>
                                    <button
                                      className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted text-emerald-600"
                                      onClick={() =>
                                        handleStatusChange(
                                          hackathon.id,
                                          "PUBLISHED"
                                        )
                                      }
                                    >
                                      <CheckCircle className="h-4 w-4" />
                                      Approve & Publish
                                    </button>
                                    <button
                                      className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted text-red-600"
                                      onClick={() =>
                                        handleStatusChange(
                                          hackathon.id,
                                          "DRAFT"
                                        )
                                      }
                                    >
                                      <XCircle className="h-4 w-4" />
                                      Reject
                                    </button>
                                  </>
                                )}
                                {hackathon.status === "PUBLISHED" && (
                                  <button
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted text-amber-600"
                                    onClick={() =>
                                      handleStatusChange(
                                        hackathon.id,
                                        "CANCELLED"
                                      )
                                    }
                                  >
                                    <XCircle className="h-4 w-4" />
                                    Unpublish
                                  </button>
                                )}
                                <button
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted text-destructive"
                                  onClick={() => handleDelete(hackathon.id)}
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
