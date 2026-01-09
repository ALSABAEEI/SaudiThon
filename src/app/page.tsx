import Link from "next/link";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { HackathonCard } from "@/components/hackathons";
import { Badge, Button, Card, CardContent } from "@/components/ui";
import { db } from "@/lib/db";

async function getFeaturedHackathons() {
  return db.hackathon.findMany({
    where: {
      isFeatured: true,
      status: "PUBLISHED",
    },
    include: {
      organization: true,
      category: true,
    },
    orderBy: {
      applicationDeadline: "asc",
    },
    take: 6,
  });
}

async function getUpcomingHackathons() {
  return db.hackathon.findMany({
    where: {
      status: "PUBLISHED",
      applicationDeadline: {
        gte: new Date(),
      },
    },
    include: {
      organization: true,
      category: true,
    },
    orderBy: {
      applicationDeadline: "asc",
    },
    take: 6,
  });
}

async function getCategories() {
  return db.category.findMany({
    include: {
      _count: {
        select: { hackathons: true },
      },
    },
    orderBy: {
      name: "asc",
    },
  });
}

async function getStats() {
  const [hackathonCount, organizationCount, categoryCount] = await Promise.all([
    db.hackathon.count({ where: { status: "PUBLISHED" } }),
    db.organization.count({ where: { isVerified: true } }),
    db.category.count(),
  ]);
  return { hackathonCount, organizationCount, categoryCount };
}

export default async function Home() {
  const [featuredHackathons, upcomingHackathons, categories, stats] =
    await Promise.all([
      getFeaturedHackathons(),
      getUpcomingHackathons(),
      getCategories(),
      getStats(),
    ]);

  const t = await getTranslations("home");
  const tCommon = await getTranslations("common");
  
  const cookieStore = await cookies();
  const locale = cookieStore.get("locale")?.value || "en";

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary to-primary/80 text-primary-foreground py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <Badge variant="secondary" className="mb-4">
              🇸🇦 {locale === "ar" ? "منصة الهاكاثون الأولى في السعودية" : "Saudi Arabia's #1 Hackathon Platform"}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              {t("hero.title")}
            </h1>
            <p className="text-lg md:text-xl mb-8 opacity-90">
              {t("hero.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link href="/hackathons">{t("hero.cta")}</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
                asChild
              >
                <Link href="/organizations/register">{t("hero.secondaryCta")}</Link>
              </Button>
            </div>
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-1/2 -right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-1/2 -left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">
                {stats.hackathonCount}+
              </div>
              <div className="text-muted-foreground">{t("stats.hackathons")}</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">
                {stats.organizationCount}+
              </div>
              <div className="text-muted-foreground">{t("stats.organizations")}</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">
                {stats.categoryCount}
              </div>
              <div className="text-muted-foreground">{t("stats.categories")}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Hackathons */}
      {featuredHackathons.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-3xl font-bold mb-2">{t("featured.title")}</h2>
                <p className="text-muted-foreground">
                  {t("featured.subtitle")}
                </p>
              </div>
              <Button variant="outline" asChild>
                <Link href="/hackathons?featured=true">{tCommon("viewAll")}</Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredHackathons.map((hackathon) => (
                <HackathonCard key={hackathon.id} hackathon={hackathon} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Upcoming Hackathons */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">{t("upcoming.title")}</h2>
              <p className="text-muted-foreground">
                {t("upcoming.subtitle")}
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/hackathons">{tCommon("browseAll")}</Link>
            </Button>
          </div>
          {upcomingHackathons.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingHackathons.map((hackathon) => (
                <HackathonCard key={hackathon.id} hackathon={hackathon} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">
                  {t("upcoming.empty")}
                </p>
                <Button asChild>
                  <Link href="/hackathons">{tCommon("viewAll")} {tCommon("hackathons")}</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">{t("categories.title")}</h2>
            <p className="text-muted-foreground">
              {t("categories.subtitle")}
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/hackathons?category=${category.slug}`}
                className="group"
              >
                <Card className="transition-all hover:shadow-lg hover:border-primary/50">
                  <CardContent className="p-6 text-center">
                    <div className="text-4xl mb-3">{category.icon || "🏆"}</div>
                    <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {category._count.hackathons} {category._count.hackathons !== 1 
                        ? (locale === "ar" ? "هاكاثونات" : "hackathons") 
                        : (locale === "ar" ? "هاكاثون" : "hackathon")}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {t("cta.title")}
          </h2>
          <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
            {t("cta.subtitle")}
          </p>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/organizations/register">{t("cta.button")}</Link>
          </Button>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">{t("howItWorks.title")}</h2>
            <p className="text-muted-foreground">
              {t("howItWorks.subtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">{t("howItWorks.step1.title")}</h3>
              <p className="text-muted-foreground">
                {t("howItWorks.step1.description")}
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">{t("howItWorks.step2.title")}</h3>
              <p className="text-muted-foreground">
                {t("howItWorks.step2.description")}
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">{t("howItWorks.step3.title")}</h3>
              <p className="text-muted-foreground">
                {t("howItWorks.step3.description")}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
