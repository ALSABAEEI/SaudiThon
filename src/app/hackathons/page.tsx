import { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { HackathonCard, HackathonFilters } from "@/components/hackathons";
import { Button, Card, CardContent } from "@/components/ui";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Browse Hackathons | SaudiThon",
  description:
    "Discover and join hackathons in Saudi Arabia. Filter by category, skill level, format, and location.",
  openGraph: {
    title: "Browse Hackathons | SaudiThon",
    description:
      "Discover and join hackathons in Saudi Arabia. Filter by category, skill level, format, and location.",
    type: "website",
  },
};

interface SearchParams {
  category?: string;
  level?: string;
  format?: string;
  city?: string;
  search?: string;
  featured?: string;
  page?: string;
}

interface HackathonWithRelations {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  bannerUrl: string | null;
  startDate: Date;
  endDate: Date;
  registrationDeadline: Date;
  level: string;
  format: string;
  prizePool: number | null;
  isFeatured: boolean;
  city: string | null;
  organization: {
    id: string;
    name: string;
    logo: string | null;
    isVerified: boolean;
  };
  categories: {
    id: string;
    name: string;
    slug: string;
  }[];
}

async function getHackathons(searchParams: SearchParams) {
  const page = parseInt(searchParams.page || "1");
  const pageSize = 12;
  const skip = (page - 1) * pageSize;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = {
    status: "PUBLISHED",
  };

  if (searchParams.category) {
    where.categories = {
      some: {
        slug: searchParams.category,
      },
    };
  }

  if (searchParams.level && ["BEGINNER", "INTERMEDIATE", "ADVANCED", "ALL_LEVELS"].includes(searchParams.level)) {
    where.level = searchParams.level;
  }

  if (searchParams.format && ["IN_PERSON", "ONLINE", "HYBRID"].includes(searchParams.format)) {
    where.format = searchParams.format;
  }

  if (searchParams.city) {
    where.city = {
      contains: searchParams.city,
      mode: "insensitive",
    };
  }

  if (searchParams.featured === "true") {
    where.isFeatured = true;
  }

  if (searchParams.search) {
    where.OR = [
      { title: { contains: searchParams.search, mode: "insensitive" } },
      { shortDescription: { contains: searchParams.search, mode: "insensitive" } },
    ];
  }

  const [hackathons, total] = await Promise.all([
    db.hackathon.findMany({
      where,
      include: {
        organization: true,
        categories: true,
      },
      orderBy: [
        { isFeatured: "desc" },
        { registrationDeadline: "asc" },
      ],
      skip,
      take: pageSize,
    }),
    db.hackathon.count({ where }),
  ]);

  return {
    hackathons,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

async function getCategories() {
  return db.category.findMany({
    orderBy: { name: "asc" },
  });
}

async function getCities() {
  const cities = await db.hackathon.findMany({
    where: {
      status: "PUBLISHED",
      city: { not: null },
    },
    select: { city: true },
    distinct: ["city"],
  });
  return cities.map((c: { city: string | null }) => c.city).filter(Boolean) as string[];
}

export default async function HackathonsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const [{ hackathons, total, page, totalPages }, categories, cities] =
    await Promise.all([
      getHackathons(params),
      getCategories(),
      getCities(),
    ]);

  const t = await getTranslations("hackathons");
  const tCommon = await getTranslations("common");

  const hasFilters =
    params.category ||
    params.level ||
    params.format ||
    params.city ||
    params.search ||
    params.featured;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-muted/50 py-12 md:py-16">
        <div className="container mx-auto">
          <h1 className="text-4xl font-bold mb-4">{t("title")}</h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            {t("subtitle")}
          </p>
        </div>
      </div>

      <div className="container mx-auto py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-1">
            <Suspense fallback={<div>{tCommon("loading")}</div>}>
              <HackathonFilters categories={categories} cities={cities} />
            </Suspense>
          </aside>

          {/* Hackathon Grid */}
          <main className="lg:col-span-3">
            {/* Results Header */}
            <div className="flex justify-between items-center mb-6">
              <p className="text-muted-foreground">
                {hackathons.length} / {total} {t("title").toLowerCase()}
                {hasFilters && (
                  <Link
                    href="/hackathons"
                    className="ms-2 text-primary hover:underline"
                  >
                    {t("filters.clearFilters")}
                  </Link>
                )}
              </p>
            </div>

            {hackathons.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {hackathons.map((hackathon: HackathonWithRelations) => (
                    <HackathonCard key={hackathon.id} hackathon={hackathon} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center gap-2 mt-8">
                    {page > 1 && (
                      <Button variant="outline" asChild>
                        <Link
                          href={{
                            pathname: "/hackathons",
                            query: { ...params, page: page - 1 },
                          }}
                        >
                          {tCommon("previous")}
                        </Link>
                      </Button>
                    )}
                    <span className="flex items-center px-4 text-muted-foreground">
                      {page} / {totalPages}
                    </span>
                    {page < totalPages && (
                      <Button variant="outline" asChild>
                        <Link
                          href={{
                            pathname: "/hackathons",
                            query: { ...params, page: page + 1 },
                          }}
                        >
                          {tCommon("next")}
                        </Link>
                      </Button>
                    )}
                  </div>
                )}
              </>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <div className="text-4xl mb-4">🔍</div>
                  <h3 className="text-xl font-semibold mb-2">
                    {tCommon("noResults")}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {hasFilters
                      ? t("filters.clearFilters")
                      : tCommon("noResults")}
                  </p>
                  {hasFilters && (
                    <Button asChild>
                      <Link href="/hackathons">{t("filters.clearFilters")}</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
