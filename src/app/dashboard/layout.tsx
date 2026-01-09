import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Button } from "@/components/ui";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Settings,
  Plus,
  Building2,
  ChevronDown,
} from "lucide-react";

async function getUserOrganization(userId: string) {
  const membership = await db.organizationMember.findFirst({
    where: { userId },
    include: {
      organization: true,
    },
  });
  return membership?.organization;
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const organization = await getUserOrganization(session.user.id);

  if (!organization) {
    redirect("/organizations/register");
  }

  const navItems = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Hackathons",
      href: "/dashboard/hackathons",
      icon: Calendar,
    },
    {
      label: "Team",
      href: "/dashboard/team",
      icon: Users,
    },
    {
      label: "Settings",
      href: "/dashboard/settings",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 border-b bg-background">
        <div className="flex h-16 items-center px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <span className="text-2xl">🏆</span>
            <span>SaudiThon</span>
          </Link>

          <div className="ml-8 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{organization.name}</span>
            {organization.isVerified && (
              <span className="text-blue-500 text-sm">✓</span>
            )}
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </div>

          <div className="ml-auto flex items-center gap-4">
            <Button asChild>
              <Link href="/dashboard/hackathons/new">
                <Plus className="h-4 w-4 mr-2" />
                New Hackathon
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-medium">
                {session.user.name?.[0] || session.user.email?.[0]}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden md:flex w-64 flex-col border-r bg-background min-h-[calc(100vh-4rem)]">
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t">
            <div className="rounded-lg bg-muted p-4">
              <h4 className="font-medium text-sm mb-1">Need Help?</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Check our documentation or contact support.
              </p>
              <Button variant="outline" size="sm" className="w-full" asChild>
                <Link href="/help">View Docs</Link>
              </Button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
