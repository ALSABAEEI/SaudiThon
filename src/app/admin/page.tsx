import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, Badge } from "@/components/ui";
import {
  Users,
  Building2,
  Calendar,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Activity,
} from "lucide-react";
import Link from "next/link";

interface RecentUser {
  id: string;
  name: string | null;
  email: string;
  createdAt: Date;
  role: string;
}

interface RecentHackathon {
  id: string;
  title: string;
  status: string;
  createdAt: Date;
  organization: { name: string };
}

export default async function AdminDashboardPage() {
  // Fetch statistics
  const [
    totalUsers,
    totalOrganizations,
    totalHackathons,
    pendingHackathons,
    pendingOrganizations,
    recentUsers,
    recentHackathons,
  ] = await Promise.all([
    db.user.count(),
    db.organization.count(),
    db.hackathon.count(),
    db.hackathon.count({ where: { status: "PENDING_REVIEW" } }),
    db.organization.count({ where: { isVerified: false } }),
    db.user.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        role: true,
      },
    }),
    db.hackathon.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        organization: { select: { name: true } },
      },
    }),
  ]);

  const stats = [
    {
      title: "Total Users",
      value: totalUsers,
      icon: Users,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      href: "/admin/users",
    },
    {
      title: "Organizations",
      value: totalOrganizations,
      icon: Building2,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      href: "/admin/organizations",
    },
    {
      title: "Hackathons",
      value: totalHackathons,
      icon: Calendar,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      href: "/admin/hackathons",
    },
    {
      title: "Pending Review",
      value: pendingHackathons,
      icon: Clock,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      href: "/admin/hackathons?status=pending",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Platform overview and management
        </p>
      </div>

      {/* Alerts */}
      {(pendingHackathons > 0 || pendingOrganizations > 0) && (
        <Card className="border-amber-500/50 bg-amber-500/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <div className="flex-1">
                <p className="font-medium">Items Requiring Attention</p>
                <p className="text-sm text-muted-foreground">
                  {pendingHackathons > 0 &&
                    `${pendingHackathons} hackathon(s) pending review`}
                  {pendingHackathons > 0 && pendingOrganizations > 0 && " • "}
                  {pendingOrganizations > 0 &&
                    `${pendingOrganizations} organization(s) awaiting verification`}
                </p>
              </div>
              <div className="flex gap-2">
                {pendingHackathons > 0 && (
                  <Link
                    href="/admin/hackathons?status=pending"
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Review Hackathons
                  </Link>
                )}
                {pendingOrganizations > 0 && (
                  <Link
                    href="/admin/organizations?verified=false"
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Verify Organizations
                  </Link>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.title} href={stat.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-3xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Users */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Users</h2>
            <Link
              href="/admin/users"
              className="text-sm text-primary hover:underline"
            >
              View All
            </Link>
          </CardHeader>
          <CardContent>
            {recentUsers.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No users yet
              </p>
            ) : (
              <div className="space-y-4">
                {recentUsers.map((user: RecentUser) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-medium">
                          {(user.name || user.email)[0].toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {user.name || "Unnamed User"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="outline"
                        className={
                          user.role === "ADMIN"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-gray-100 text-gray-800"
                        }
                      >
                        {user.role}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Hackathons */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Hackathons</h2>
            <Link
              href="/admin/hackathons"
              className="text-sm text-primary hover:underline"
            >
              View All
            </Link>
          </CardHeader>
          <CardContent>
            {recentHackathons.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No hackathons yet
              </p>
            ) : (
              <div className="space-y-4">
                {recentHackathons.map((hackathon: RecentHackathon) => (
                  <div
                    key={hackathon.id}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium">{hackathon.title}</p>
                      <p className="text-xs text-muted-foreground">
                        by {hackathon.organization.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="outline"
                        className={
                          hackathon.status === "PUBLISHED"
                            ? "bg-emerald-100 text-emerald-800"
                            : hackathon.status === "PENDING_REVIEW"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-gray-100 text-gray-800"
                        }
                      >
                        {hackathon.status.replace(/_/g, " ")}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(hackathon.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Quick Actions</h2>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <Link
              href="/admin/hackathons?status=pending"
              className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
            >
              <Clock className="h-5 w-5 text-amber-500" />
              <div>
                <p className="font-medium">Review Hackathons</p>
                <p className="text-xs text-muted-foreground">
                  {pendingHackathons} pending
                </p>
              </div>
            </Link>

            <Link
              href="/admin/organizations?verified=false"
              className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
            >
              <CheckCircle className="h-5 w-5 text-emerald-500" />
              <div>
                <p className="font-medium">Verify Organizations</p>
                <p className="text-xs text-muted-foreground">
                  {pendingOrganizations} pending
                </p>
              </div>
            </Link>

            <Link
              href="/admin/categories"
              className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
            >
              <Activity className="h-5 w-5 text-blue-500" />
              <div>
                <p className="font-medium">Manage Categories</p>
                <p className="text-xs text-muted-foreground">Add or edit</p>
              </div>
            </Link>

            <Link
              href="/admin/analytics"
              className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
            >
              <TrendingUp className="h-5 w-5 text-purple-500" />
              <div>
                <p className="font-medium">View Analytics</p>
                <p className="text-xs text-muted-foreground">Platform stats</p>
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
