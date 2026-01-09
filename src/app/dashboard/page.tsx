import { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, Badge, Button } from "@/components/ui";
import {
  Calendar,
  Eye,
  Bookmark,
  TrendingUp,
  Clock,
  AlertCircle,
} from "lucide-react";
import { formatDate, formatDateShort } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard | SaudiThon",
  description: "Manage your organization and hackathons",
};

interface DashboardHackathon {
  id: string;
  title: string;
  slug: string;
  status: string;
  startDate: Date;
  endDate: Date;
  applicationDeadline: Date;
  viewCount: number;
  bookmarkCount: number;
  isFeatured: boolean;
}

async function getDashboardData(userId: string) {
  const membership = await db.organizationMember.findFirst({
    where: { userId },
    include: { organization: true },
  });

  if (!membership) return null;

  const orgId = membership.organization.id;

  const [hackathons, stats] = await Promise.all([
    db.hackathon.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        startDate: true,
        endDate: true,
        applicationDeadline: true,
        viewCount: true,
        bookmarkCount: true,
        isFeatured: true,
      },
    }),
    db.hackathon.aggregate({
      where: { organizationId: orgId },
      _count: true,
      _sum: {
        viewCount: true,
        bookmarkCount: true,
      },
    }),
  ]);

  const statusCounts = await db.hackathon.groupBy({
    by: ["status"],
    where: { organizationId: orgId },
    _count: true,
  });

  return {
    organization: membership.organization,
    hackathons,
    stats: {
      total: stats._count,
      views: stats._sum.viewCount || 0,
      bookmarks: stats._sum.bookmarkCount || 0,
      statusCounts: statusCounts.reduce(
        (acc: Record<string, number>, item: { status: string; _count: number }) => ({ ...acc, [item.status]: item._count }),
        {} as Record<string, number>
      ),
    },
  };
}

function getStatusBadgeVariant(status: string) {
  switch (status) {
    case "PUBLISHED":
      return "success";
    case "DRAFT":
      return "secondary";
    case "PENDING_REVIEW":
      return "warning";
    case "CLOSED":
      return "destructive";
    default:
      return "outline";
  }
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const data = await getDashboardData(session.user.id);
  if (!data) redirect("/organizations/register");

  const { organization, hackathons, stats } = data;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here&apos;s an overview of your hackathons.
        </p>
      </div>

      {/* Verification Alert */}
      {!organization.isVerified && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800">
          <AlertCircle className="h-5 w-5" />
          <div className="flex-1">
            <p className="font-medium">Organization not verified</p>
            <p className="text-sm">
              Verify your organization to unlock featured listings and
              additional features.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/settings">Verify Now</Link>
          </Button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-sm font-medium text-muted-foreground">
              Total Hackathons
            </span>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              {stats.statusCounts["PUBLISHED"] || 0} published
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-sm font-medium text-muted-foreground">
              Total Views
            </span>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.views.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Across all hackathons</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-sm font-medium text-muted-foreground">
              Total Bookmarks
            </span>
            <Bookmark className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.bookmarks.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">User interest</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-sm font-medium text-muted-foreground">
              Pending Review
            </span>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.statusCounts["PENDING_REVIEW"] || 0}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Hackathons */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Recent Hackathons</h2>
            <p className="text-sm text-muted-foreground">
              Your latest hackathon events
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/dashboard/hackathons">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {hackathons.length > 0 ? (
            <div className="space-y-4">
              {hackathons.map((hackathon: DashboardHackathon) => (
                <div
                  key={hackathon.id}
                  className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/hackathons/${hackathon.id}`}
                        className="font-medium hover:underline"
                      >
                        {hackathon.title}
                      </Link>
                      {hackathon.isFeatured && (
                        <Badge className="bg-yellow-500">Featured</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>
                        {formatDateShort(hackathon.startDate)} -{" "}
                        {formatDateShort(hackathon.endDate)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" /> {hackathon.viewCount}
                      </span>
                      <span className="flex items-center gap-1">
                        <Bookmark className="h-3 w-3" /> {hackathon.bookmarkCount}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusBadgeVariant(hackathon.status) as "success" | "secondary" | "warning" | "destructive" | "outline"}>
                      {hackathon.status.replace("_", " ")}
                    </Badge>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/dashboard/hackathons/${hackathon.id}/edit`}>
                        Edit
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No hackathons yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first hackathon to get started.
              </p>
              <Button asChild>
                <Link href="/dashboard/hackathons/new">Create Hackathon</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="cursor-pointer hover:border-primary/50 transition-colors">
          <Link href="/dashboard/hackathons/new">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Create Hackathon</h3>
                  <p className="text-sm text-muted-foreground">
                    Set up a new hackathon event
                  </p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:border-primary/50 transition-colors">
          <Link href="/dashboard/team">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Manage Team</h3>
                  <p className="text-sm text-muted-foreground">
                    Invite members to help manage
                  </p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:border-primary/50 transition-colors">
          <Link href="/dashboard/settings">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <AlertCircle className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Organization Settings</h3>
                  <p className="text-sm text-muted-foreground">
                    Update profile and preferences
                  </p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>
    </div>
  );
}
