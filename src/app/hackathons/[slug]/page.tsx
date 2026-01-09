import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Badge, Button, Card, CardContent, CardHeader } from "@/components/ui";
import { db } from "@/lib/db";
import { formatDate, formatDateRange, formatCurrency } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getHackathon(slug: string) {
  return db.hackathon.findUnique({
    where: { slug },
    include: {
      organization: true,
      categories: true,
      tags: true,
    },
  });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const hackathon = await getHackathon(slug);

  if (!hackathon) {
    return {
      title: "Hackathon Not Found | SaudiThon",
    };
  }

  return {
    title: hackathon.metaTitle || `${hackathon.title} | SaudiThon`,
    description: hackathon.metaDescription || hackathon.shortDescription,
    keywords: hackathon.metaKeywords?.split(",").map((k: string) => k.trim()),
    openGraph: {
      title: hackathon.ogTitle || hackathon.title,
      description: hackathon.ogDescription || hackathon.shortDescription,
      images: hackathon.ogImage ? [hackathon.ogImage] : hackathon.bannerUrl ? [hackathon.bannerUrl] : [],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: hackathon.twitterTitle || hackathon.title,
      description: hackathon.twitterDescription || hackathon.shortDescription,
      images: hackathon.twitterImage ? [hackathon.twitterImage] : hackathon.bannerUrl ? [hackathon.bannerUrl] : [],
    },
  };
}

export async function generateStaticParams() {
  const hackathons = await db.hackathon.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true },
  });
  return hackathons.map((h: { slug: string }) => ({ slug: h.slug }));
}

function getStatusColor(registrationDeadline: Date, endDate: Date) {
  const now = new Date();
  if (now > endDate) return { label: "Ended", color: "bg-gray-500" };
  if (now > registrationDeadline) return { label: "Registration Closed", color: "bg-yellow-500" };
  return { label: "Open for Registration", color: "bg-green-500" };
}

export default async function HackathonDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const hackathon = await getHackathon(slug);

  if (!hackathon || hackathon.status !== "PUBLISHED") {
    notFound();
  }

  const status = getStatusColor(hackathon.registrationDeadline, hackathon.endDate);

  // JSON-LD Structured Data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: hackathon.title,
    description: hackathon.shortDescription,
    image: hackathon.bannerUrl,
    startDate: hackathon.startDate.toISOString(),
    endDate: hackathon.endDate.toISOString(),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode:
      hackathon.format === "ONLINE"
        ? "https://schema.org/OnlineEventAttendanceMode"
        : hackathon.format === "IN_PERSON"
        ? "https://schema.org/OfflineEventAttendanceMode"
        : "https://schema.org/MixedEventAttendanceMode",
    location:
      hackathon.format === "ONLINE"
        ? {
            "@type": "VirtualLocation",
            url: hackathon.registrationUrl,
          }
        : {
            "@type": "Place",
            name: hackathon.venue || hackathon.city,
            address: {
              "@type": "PostalAddress",
              addressLocality: hackathon.city,
              addressCountry: "SA",
            },
          },
    organizer: {
      "@type": "Organization",
      name: hackathon.organization.name,
      url: hackathon.organization.website,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "SAR",
      availability: "https://schema.org/InStock",
      validFrom: hackathon.createdAt.toISOString(),
      url: hackathon.registrationUrl,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="min-h-screen">
        {/* Hero Banner */}
        <div className="relative h-64 md:h-96 bg-muted">
          {hackathon.bannerUrl ? (
            <Image
              src={hackathon.bannerUrl}
              alt={hackathon.title}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
            <div className="container mx-auto">
              <div className="flex items-center gap-2 mb-4">
                <span className={`w-3 h-3 rounded-full ${status.color}`} />
                <span className="text-white text-sm">{status.label}</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
                {hackathon.title}
              </h1>
              <div className="flex flex-wrap gap-2">
                {hackathon.categories.map((category: Category) => (
                  <Badge key={category.id} variant="secondary">
                    {category.name}
                  </Badge>
                ))}
                <Badge variant="outline" className="bg-white/10 text-white border-white/30">
                  {hackathon.level.replace("_", " ")}
                </Badge>
                <Badge variant="outline" className="bg-white/10 text-white border-white/30">
                  {hackathon.format.replace("_", " ")}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Short Description */}
              <section>
                <p className="text-xl text-muted-foreground">
                  {hackathon.shortDescription}
                </p>
              </section>

              {/* Full Description */}
              <section>
                <h2 className="text-2xl font-bold mb-4">About This Hackathon</h2>
                <div
                  className="prose prose-lg max-w-none dark:prose-invert"
                  dangerouslySetInnerHTML={{ __html: hackathon.description }}
                />
              </section>

              {/* Prizes */}
              {hackathon.prizes && (
                <section>
                  <h2 className="text-2xl font-bold mb-4">Prizes</h2>
                  <div
                    className="prose prose-lg max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: hackathon.prizes }}
                  />
                </section>
              )}

              {/* Eligibility */}
              {hackathon.eligibility && (
                <section>
                  <h2 className="text-2xl font-bold mb-4">Eligibility</h2>
                  <div
                    className="prose prose-lg max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: hackathon.eligibility }}
                  />
                </section>
              )}

              {/* Rules */}
              {hackathon.rules && (
                <section>
                  <h2 className="text-2xl font-bold mb-4">Rules & Guidelines</h2>
                  <div
                    className="prose prose-lg max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: hackathon.rules }}
                  />
                </section>
              )}

              {/* Tags */}
              {hackathon.tags.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold mb-3">Tags</h2>
                  <div className="flex flex-wrap gap-2">
                    {hackathon.tags.map((tag: Tag) => (
                      <Badge key={tag.id} variant="outline">
                        #{tag.name}
                      </Badge>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-1 space-y-6">
              {/* Register Card */}
              <Card className="sticky top-4">
                <CardHeader>
                  <h3 className="text-xl font-bold">Register Now</h3>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Key Dates */}
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Event Dates</span>
                      <span className="font-medium">
                        {formatDateRange(hackathon.startDate, hackathon.endDate)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Registration Deadline</span>
                      <span className="font-medium">
                        {formatDate(hackathon.registrationDeadline)}
                      </span>
                    </div>
                    {hackathon.maxParticipants && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Max Participants</span>
                        <span className="font-medium">
                          {hackathon.maxParticipants.toLocaleString()}
                        </span>
                      </div>
                    )}
                    {hackathon.prizePool && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Prize Pool</span>
                        <span className="font-medium text-primary">
                          {formatCurrency(hackathon.prizePool)}
                        </span>
                      </div>
                    )}
                  </div>

                  <hr />

                  {/* Location */}
                  <div>
                    <h4 className="font-semibold mb-2">Location</h4>
                    {hackathon.format === "ONLINE" ? (
                      <p className="text-muted-foreground">Online Event</p>
                    ) : (
                      <div className="text-muted-foreground">
                        {hackathon.venue && <p>{hackathon.venue}</p>}
                        <p>{hackathon.city}</p>
                      </div>
                    )}
                  </div>

                  {/* CTA */}
                  <Button size="lg" className="w-full" asChild>
                    <a
                      href={hackathon.registrationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Register for This Hackathon
                    </a>
                  </Button>

                  {hackathon.websiteUrl && (
                    <Button variant="outline" className="w-full" asChild>
                      <a
                        href={hackathon.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Visit Official Website
                      </a>
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Organization Card */}
              <Card>
                <CardHeader>
                  <h3 className="font-semibold">Organized by</h3>
                </CardHeader>
                <CardContent>
                  <Link
                    href={`/organizations/${hackathon.organization.id}`}
                    className="flex items-center gap-4 hover:bg-muted/50 -mx-4 px-4 py-2 rounded-lg transition-colors"
                  >
                    {hackathon.organization.logo ? (
                      <Image
                        src={hackathon.organization.logo}
                        alt={hackathon.organization.name}
                        width={48}
                        height={48}
                        className="rounded-lg"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                        <span className="text-xl font-bold">
                          {hackathon.organization.name[0]}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="font-semibold">
                        {hackathon.organization.name}
                      </p>
                      {hackathon.organization.isVerified && (
                        <Badge variant="secondary" className="mt-1">
                          ✓ Verified
                        </Badge>
                      )}
                    </div>
                  </Link>
                </CardContent>
              </Card>

              {/* Share Card */}
              <Card>
                <CardHeader>
                  <h3 className="font-semibold">Share This Hackathon</h3>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <a
                        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                          `Check out ${hackathon.title} on SaudiThon!`
                        )}&url=${encodeURIComponent(
                          `https://saudithon.com/hackathons/${hackathon.slug}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Twitter
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <a
                        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                          `https://saudithon.com/hackathons/${hackathon.slug}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        LinkedIn
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}
