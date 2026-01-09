import { db } from "@/lib/db";
import { NextResponse } from "next/server";

interface RSSHackathon {
  title: string;
  slug: string;
  shortDescription: string | null;
  fullDescription: string | null;
  createdAt: Date;
  startDate: Date;
  endDate: Date;
  city: string | null;
  country: string;
  totalPrizePool: number | null;
  currency: string;
  organization: { name: string };
  category: { name: string } | null;
}

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://saudithon.com";

  // Fetch latest published hackathons
  const hackathons: RSSHackathon[] = await db.hackathon.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      organization: {
        select: { name: true },
      },
      category: {
        select: { name: true },
      },
    },
  });

  const rssItems = hackathons
    .map((hackathon: RSSHackathon) => {
      const description = hackathon.shortDescription || hackathon.fullDescription?.slice(0, 200) || "";
      const pubDate = new Date(hackathon.createdAt).toUTCString();
      const startDate = new Date(hackathon.startDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const endDate = new Date(hackathon.endDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      return `
    <item>
      <title><![CDATA[${hackathon.title}]]></title>
      <link>${baseUrl}/hackathons/${hackathon.slug}</link>
      <guid isPermaLink="true">${baseUrl}/hackathons/${hackathon.slug}</guid>
      <description><![CDATA[${description}]]></description>
      <pubDate>${pubDate}</pubDate>
      <category>${hackathon.category?.name || "Hackathon"}</category>
      <author>${hackathon.organization.name}</author>
      <dc:creator>${hackathon.organization.name}</dc:creator>
      <event:startDate>${startDate}</event:startDate>
      <event:endDate>${endDate}</event:endDate>
      ${hackathon.city ? `<event:location>${hackathon.city}, ${hackathon.country}</event:location>` : ""}
      ${hackathon.totalPrizePool ? `<event:prize>${hackathon.totalPrizePool} ${hackathon.currency}</event:prize>` : ""}
    </item>`;
    })
    .join("");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" 
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:atom="http://www.w3.org/2005/Atom"
  xmlns:event="http://purl.org/rss/1.0/modules/event/">
  <channel>
    <title>SaudiThon - Saudi Arabia Hackathons</title>
    <link>${baseUrl}</link>
    <description>Discover the latest hackathons, coding competitions, and innovation challenges in Saudi Arabia. Stay updated with Vision 2030 tech events.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml"/>
    <image>
      <url>${baseUrl}/logo.png</url>
      <title>SaudiThon</title>
      <link>${baseUrl}</link>
    </image>
    ${rssItems}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
