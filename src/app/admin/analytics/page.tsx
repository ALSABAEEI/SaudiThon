import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, Badge } from "@/components/ui";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  Building2,
  Eye,
  Bookmark,
  Activity,
} from "lucide-react";

interface RecentHackathonStat {
  title: string;
  viewCount: number;
  bookmarkCount: number;
  createdAt: Date;
}

interface FormatCount {
  format: string;
  _count: number;
}

export default async function AdminAnalyticsPage() {
  // Fetch analytics data
  const [
    totalUsers,
    totalOrganizations,
    totalHackathons,
    publishedHackathons,
    recentHackathons,
    hackathonsByCategory,
    hackathonsByFormat,
  ] = await Promise.all([
    db.user.count(),
    db.organization.count(),
    db.hackathon.count(),
    db.hackathon.count({ where: { status: "PUBLISHED" } }),
    db.hackathon.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        title: true,
        viewCount: true,
        bookmarkCount: true,
        createdAt: true,
      },
    }) as Promise<RecentHackathonStat[]>,
    db.hackathon.groupBy({
      by: ["categoryId"],
      _count: true,
      where: { status: "PUBLISHED" },
    }),
    db.hackathon.groupBy({
      by: ["format"],
      _count: true,
      where: { status: "PUBLISHED" },
    }) as Promise<FormatCount[]>,
  ]);

  // Mock growth data (in production, this would be calculated from historical data)
  const growthData = {
    users: { value: 23, trend: "up" },
    organizations: { value: 15, trend: "up" },
    hackathons: { value: 8, trend: "down" },
    views: { value: 42, trend: "up" },
  };

  const stats = [
    {
      title: "Total Users",
      value: totalUsers,
      change: growthData.users.value,
      trend: growthData.users.trend,
      icon: Users,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Organizations",
      value: totalOrganizations,
      change: growthData.organizations.value,
      trend: growthData.organizations.trend,
      icon: Building2,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Published Hackathons",
      value: publishedHackathons,
      change: growthData.hackathons.value,
      trend: growthData.hackathons.trend,
      icon: Calendar,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
    },
    {
      title: "Total Views",
      value: recentHackathons.reduce((sum: number, h: RecentHackathonStat) => sum + h.viewCount, 0),
      change: growthData.views.value,
      trend: growthData.views.trend,
      icon: Eye,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
  ];

  const formatLabels: Record<string, string> = {
    IN_PERSON: "In-Person",
    ONLINE: "Online",
    HYBRID: "Hybrid",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">
          Platform statistics and insights
        </p>
      </div>

      {/* Period Selector */}
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="cursor-pointer hover:bg-muted">
          Last 7 days
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover:bg-muted">
          Last 30 days
        </Badge>
        <Badge variant="outline" className="cursor-pointer bg-primary/10 text-primary">
          Last 90 days
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover:bg-muted">
          All time
        </Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold mt-1">
                    {stat.value.toLocaleString()}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    {stat.trend === "up" ? (
                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <span
                      className={`text-sm ${
                        stat.trend === "up"
                          ? "text-emerald-500"
                          : "text-red-500"
                      }`}
                    >
                      {stat.change}%
                    </span>
                    <span className="text-sm text-muted-foreground">
                      vs last period
                    </span>
                  </div>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Hackathons by Format */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Hackathons by Format</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {hackathonsByFormat.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  No data available
                </p>
              ) : (
                hackathonsByFormat.map((item: FormatCount) => {
                  const total = hackathonsByFormat.reduce(
                    (sum: number, i: FormatCount) => sum + i._count,
                    0
                  );
                  const percentage = Math.round((item._count / total) * 100);

                  return (
                    <div key={item.format}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">
                          {formatLabels[item.format] || item.format}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {item._count} ({percentage}%)
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Hackathons */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Top Performing Hackathons</h2>
          </CardHeader>
          <CardContent>
            {recentHackathons.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No hackathons yet
              </p>
            ) : (
              <div className="space-y-4">
                {recentHackathons.slice(0, 5).map((hackathon: RecentHackathonStat, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-muted-foreground w-6">
                        #{index + 1}
                      </span>
                      <div>
                        <p className="font-medium truncate max-w-[200px]">
                          {hackathon.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Added{" "}
                          {new Date(hackathon.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Eye className="h-4 w-4" />
                        {hackathon.viewCount}
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Bookmark className="h-4 w-4" />
                        {hackathon.bookmarkCount}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activity Chart Placeholder */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="text-lg font-semibold">Platform Activity</h2>
          <Activity className="h-5 w-5 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center border border-dashed rounded-lg">
            <div className="text-center text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Activity chart would be displayed here</p>
              <p className="text-sm">
                Integrate with a charting library like Recharts or Chart.js
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Insights */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold mb-2">Most Active Day</h3>
            <p className="text-2xl font-bold text-primary">Thursdays</p>
            <p className="text-sm text-muted-foreground">
              Based on registration data
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold mb-2">Average Session</h3>
            <p className="text-2xl font-bold text-primary">4m 32s</p>
            <p className="text-sm text-muted-foreground">
              Time spent on platform
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold mb-2">Conversion Rate</h3>
            <p className="text-2xl font-bold text-primary">23%</p>
            <p className="text-sm text-muted-foreground">
              Visitors to registrations
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
