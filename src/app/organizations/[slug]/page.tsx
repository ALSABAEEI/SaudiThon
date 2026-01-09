import { notFound } from "next/navigation";
import { Metadata } from "next";
import { db } from "@/lib/db";
import { Card, CardContent, Badge, Button } from "@/components/ui";
import { HackathonCard } from "@/components/hackathons";
import {
  Building2,
  MapPin,
  Globe,
  Mail,
  Calendar,
  CheckCircle,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

interface OrganizationPageProps {
  params: Promise<{ slug: string }>;
}

interface OrgHackathon {
  id: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  startDate: Date;
  endDate: Date;
  format: string;
  city: string | null;
  country: string;
  totalPrizePool: number | null;
  currency: string;
  posterImageUrl: string | null;
  isFeatured: boolean;
  status: string;
  viewCount: number;
  bookmarkCount: number;
  category: { id: string; name: string; slug: string } | null;
}

export async function generateMetadata({
  params,
}: OrganizationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const organization = await db.organization.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });

  if (!organization) {
    return {
      title: "Organization Not Found",
    };
  }

  return {
    title: organization.name,
    description:
      organization.description ||
      `View hackathons and events from ${organization.name} on SaudiThon.`,
    openGraph: {
      title: organization.name,
      description: organization.description || `${organization.name} on SaudiThon`,
    },
  };
}

export default async function OrganizationPage({ params }: OrganizationPageProps) {
  const { slug } = await params;

  const organization = await db.organization.findUnique({
    where: { slug },
    include: {
      hackathons: {
        where: { status: "PUBLISHED" },
        orderBy: { startDate: "desc" },
        include: {
          category: true,
        },
      },
      _count: {
        select: {
          hackathons: { where: { status: "PUBLISHED" } },
        },
      },
    },
  });

  if (!organization) {
    notFound();
  }

  // JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: organization.name,
    description: organization.description,
    url: organization.websiteUrl,
    address: organization.city
      ? {
          "@type": "PostalAddress",
          addressLocality: organization.city,
          addressCountry: organization.country,
        }
      : undefined,
  };

  const upcomingHackathons = organization.hackathons.filter(
    (h: OrgHackathon) => new Date(h.startDate) > new Date()
  );
  const pastHackathons = organization.hackathons.filter(
    (h: OrgHackathon) => new Date(h.startDate) <= new Date()
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen">
        {/* Header */}
        <section className="py-12 bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row gap-8 items-start">
              {/* Logo */}
              <div className="h-24 w-24 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                {organization.logoUrl ? (
                  <img
                    src={organization.logoUrl}
                    alt={organization.name}
                    className="h-24 w-24 rounded-2xl object-cover"
                  />
                ) : (
                  <Building2 className="h-12 w-12 text-primary" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold">{organization.name}</h1>
                  {organization.isVerified && (
                    <Badge className="bg-emerald-100 text-emerald-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>

                {organization.description && (
                  <p className="text-lg text-muted-foreground mb-4 max-w-2xl">
                    {organization.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {organization.city && (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {organization.city}, {organization.country}
                    </div>
                  )}
                  {organization.websiteUrl && (
                    <a
                      href={organization.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 hover:text-primary"
                    >
                      <Globe className="h-4 w-4" />
                      Website
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {organization.email && (
                    <a
                      href={`mailto:${organization.email}`}
                      className="flex items-center gap-1 hover:text-primary"
                    >
                      <Mail className="h-4 w-4" />
                      {organization.email}
                    </a>
                  )}
                </div>
              </div>

              {/* Stats */}
              <Card className="flex-shrink-0">
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary">
                      {organization._count.hackathons}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Hackathons Hosted
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Hackathons */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            {/* Upcoming */}
            {upcomingHackathons.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <Calendar className="h-6 w-6 text-primary" />
                  Upcoming Hackathons
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {upcomingHackathons.map((hackathon: OrgHackathon) => (
                    <HackathonCard
                      key={hackathon.id}
                      hackathon={{
                        ...hackathon,
                        organization: {
                          id: organization.id,
                          name: organization.name,
                          isVerified: organization.isVerified,
                        },
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Past */}
            {pastHackathons.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-6 text-muted-foreground">
                  Past Hackathons
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {pastHackathons.map((hackathon: OrgHackathon) => (
                    <HackathonCard
                      key={hackathon.id}
                      hackathon={{
                        ...hackathon,
                        organization: {
                          id: organization.id,
                          name: organization.name,
                          isVerified: organization.isVerified,
                        },
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* No Hackathons */}
            {organization.hackathons.length === 0 && (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Hackathons Yet</h3>
                <p className="text-muted-foreground">
                  This organization hasn&apos;t published any hackathons yet.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
