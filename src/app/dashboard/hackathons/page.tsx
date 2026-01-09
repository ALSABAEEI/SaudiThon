import { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, Badge, Button, Input } from "@/components/ui";
import { Plus, Search, MoreHorizontal, Eye, Bookmark, Edit, Trash2, ExternalLink } from "lucide-react";
import { formatDateShort } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Hackathons | Dashboard | SaudiThon",
  description: "Manage your organization's hackathons",
};

interface SearchParams {
  status?: string;
  search?: string;
  page?: string;
}

interface HackathonWithCategory {
  id: string;
  title: string;
  slug: string;
  status: string;
  format: string;
  startDate: Date;
  endDate: Date;
  viewCount: number;
  bookmarkCount: number;
  isFeatured: boolean;
  category: { name: string } | null;
  _count: { bookmarks: number };
}

async function getHackathons(userId: string, params: SearchParams) {
  const membership = await db.organizationMember.findFirst({
    where: { userId },
    select: { organizationId: true },
  });

  if (!membership) return { hackathons: [], total: 0 };

  const page = parseInt(params.page || "1");
  const pageSize = 10;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {
    organizationId: membership.organizationId,
  };

  if (params.status && params.status !== "all") {
    where.status = params.status;
  }

  if (params.search) {
    where.title = { contains: params.search, mode: "insensitive" };
  }

  const [hackathons, total] = await Promise.all([
    db.hackathon.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: true,
        _count: { select: { bookmarks: true } },
      },
    }),
    db.hackathon.count({ where }),
  ]);

  return { hackathons, total, page, pageSize };
}

function getStatusBadge(status: string) {
  const variants: Record<string, { variant: "success" | "secondary" | "warning" | "destructive" | "outline"; label: string }> = {
    PUBLISHED: { variant: "success", label: "Published" },
    DRAFT: { variant: "secondary", label: "Draft" },
    PENDING_REVIEW: { variant: "warning", label: "Pending Review" },
    CLOSED: { variant: "destructive", label: "Closed" },
    ARCHIVED: { variant: "outline", label: "Archived" },
  };
  return variants[status] || { variant: "outline" as const, label: status };
}

export default async function HackathonsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const params = await searchParams;
  const { hackathons, total, page = 1, pageSize = 10 } = await getHackathons(
    session.user.id,
    params
  );

  const totalPages = Math.ceil(total / pageSize);

  const statusFilters = [
    { value: "all", label: "All" },
    { value: "PUBLISHED", label: "Published" },
    { value: "DRAFT", label: "Draft" },
    { value: "PENDING_REVIEW", label: "Pending" },
    { value: "CLOSED", label: "Closed" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hackathons</h1>
          <p className="text-muted-foreground">
            Manage your organization&apos;s hackathon events
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/hackathons/new">
            <Plus className="h-4 w-4 mr-2" />
            New Hackathon
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <form>
                <Input
                  name="search"
                  placeholder="Search hackathons..."
                  defaultValue={params.search}
                  className="pl-10"
                />
              </form>
            </div>
            <div className="flex gap-2">
              {statusFilters.map((filter) => (
                <Link
                  key={filter.value}
                  href={`/dashboard/hackathons?status=${filter.value}${
                    params.search ? `&search=${params.search}` : ""
                  }`}
                >
                  <Badge
                    variant={
                      (params.status || "all") === filter.value
                        ? "default"
                        : "outline"
                    }
                    className="cursor-pointer"
                  >
                    {filter.label}
                  </Badge>
                </Link>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hackathons Table */}
      <Card>
        <CardContent className="p-0">
          {hackathons.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="text-left p-4 font-medium">Hackathon</th>
                    <th className="text-left p-4 font-medium">Status</th>
                    <th className="text-left p-4 font-medium">Dates</th>
                    <th className="text-left p-4 font-medium">Stats</th>
                    <th className="text-right p-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {hackathons.map((hackathon: HackathonWithCategory) => {
                    const status = getStatusBadge(hackathon.status);
                    return (
                      <tr key={hackathon.id} className="border-b hover:bg-muted/30">
                        <td className="p-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/dashboard/hackathons/${hackathon.id}`}
                                className="font-medium hover:underline"
                              >
                                {hackathon.title}
                              </Link>
                              {hackathon.isFeatured && (
                                <Badge className="bg-yellow-500 text-xs">
                                  Featured
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {hackathon.category?.name ?? "Uncategorized"} • {hackathon.format.replace("_", " ")}
                            </p>
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">
                          {formatDateShort(hackathon.startDate)} -{" "}
                          {formatDateShort(hackathon.endDate)}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {hackathon.viewCount}
                            </span>
                            <span className="flex items-center gap-1">
                              <Bookmark className="h-3 w-3" />
                              {hackathon._count.bookmarks}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-end gap-2">
                            {hackathon.status === "PUBLISHED" && (
                              <Button variant="ghost" size="sm" asChild>
                                <Link
                                  href={`/hackathons/${hackathon.slug}`}
                                  target="_blank"
                                >
                                  <ExternalLink className="h-4 w-4" />
                                </Link>
                              </Button>
                            )}
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/dashboard/hackathons/${hackathon.id}/edit`}>
                                <Edit className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <h3 className="font-semibold mb-2">No hackathons found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {params.search || params.status !== "all"
                  ? "Try adjusting your filters"
                  : "Create your first hackathon to get started"}
              </p>
              <Button asChild>
                <Link href="/dashboard/hackathons/new">Create Hackathon</Link>
              </Button>
            </div>
          )}
        </CardContent>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t">
            <p className="text-sm text-muted-foreground">
              Showing {(page - 1) * pageSize + 1} to{" "}
              {Math.min(page * pageSize, total)} of {total} hackathons
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Button variant="outline" size="sm" asChild>
                  <Link
                    href={`/dashboard/hackathons?page=${page - 1}${
                      params.status ? `&status=${params.status}` : ""
                    }${params.search ? `&search=${params.search}` : ""}`}
                  >
                    Previous
                  </Link>
                </Button>
              )}
              {page < totalPages && (
                <Button variant="outline" size="sm" asChild>
                  <Link
                    href={`/dashboard/hackathons?page=${page + 1}${
                      params.status ? `&status=${params.status}` : ""
                    }${params.search ? `&search=${params.search}` : ""}`}
                  >
                    Next
                  </Link>
                </Button>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
