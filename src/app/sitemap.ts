import { MetadataRoute } from "next";
import { db } from "@/lib/db";

interface SitemapItem {
  slug: string;
  updatedAt: Date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://saudithon.com";

  // Fetch all published hackathons
  const hackathons: SitemapItem[] = await db.hackathon.findMany({
    where: { status: "PUBLISHED" },
    select: {
      slug: true,
      updatedAt: true,
    },
  });

  // Fetch all categories
  const categories: SitemapItem[] = await db.category.findMany({
    select: {
      slug: true,
      updatedAt: true,
    },
  });

  // Fetch all verified organizations
  const organizations: SitemapItem[] = await db.organization.findMany({
    where: { isVerified: true },
    select: {
      slug: true,
      updatedAt: true,
    },
  });

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/hackathons`,
      lastModified: new Date(),
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  // Hackathon pages
  const hackathonPages: MetadataRoute.Sitemap = hackathons.map((hackathon) => ({
    url: `${baseUrl}/hackathons/${hackathon.slug}`,
    lastModified: hackathon.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Category pages
  const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${baseUrl}/hackathons?category=${category.slug}`,
    lastModified: category.updatedAt,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  // Organization pages
  const organizationPages: MetadataRoute.Sitemap = organizations.map((org) => ({
    url: `${baseUrl}/organizations/${org.slug}`,
    lastModified: org.updatedAt,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [
    ...staticPages,
    ...hackathonPages,
    ...categoryPages,
    ...organizationPages,
  ];
}
