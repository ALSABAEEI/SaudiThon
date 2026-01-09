import { Metadata } from "next";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { Card, CardContent, Button, Badge } from "@/components/ui";
import {
  Target,
  Users,
  Globe,
  Rocket,
  Heart,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about SaudiThon - Saudi Arabia's premier hackathon discovery platform. Our mission is to connect innovators with opportunities across the Kingdom.",
  openGraph: {
    title: "About SaudiThon",
    description:
      "Learn about SaudiThon - Saudi Arabia's premier hackathon discovery platform.",
  },
};

const stats = [
  { value: "100+", label: "Hackathons Listed" },
  { value: "50+", label: "Organizations" },
  { value: "10K+", label: "Developers Reached" },
  { value: "₹10M+", label: "Total Prize Pools" },
];

const values = [
  {
    icon: Target,
    title: "Mission-Driven",
    description:
      "We're committed to supporting Saudi Vision 2030 by fostering innovation and connecting talented developers with opportunities.",
  },
  {
    icon: Users,
    title: "Community First",
    description:
      "We believe in the power of community. Every feature we build is designed to bring developers and organizations together.",
  },
  {
    icon: Globe,
    title: "Accessible to All",
    description:
      "Whether you're a beginner or an expert, local or international - everyone has a place in Saudi Arabia's tech ecosystem.",
  },
  {
    icon: Heart,
    title: "Passion for Tech",
    description:
      "We're developers ourselves. We understand the thrill of hackathons and the impact they can have on careers and communities.",
  },
];

const team = [
  {
    name: "Ahmed Al-Rashid",
    role: "Founder & CEO",
    bio: "Former software engineer at leading Saudi tech companies with a passion for building communities.",
  },
  {
    name: "Sara Al-Qahtani",
    role: "Head of Partnerships",
    bio: "Experienced in corporate relations and community building across the GCC region.",
  },
  {
    name: "Mohammed Al-Harbi",
    role: "Lead Developer",
    bio: "Full-stack developer with expertise in building scalable platforms.",
  },
];

export default async function AboutPage() {
  const t = await getTranslations("about");
  const tCommon = await getTranslations("common");
  
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <Badge variant="outline" className="mb-4">
              {t("title")}
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              {t("subtitle")}
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              {t("mission.description")}
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-4xl font-bold text-primary">{stat.value}</p>
                <p className="text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
              <p className="text-lg text-muted-foreground mb-4">
                We believe that hackathons are more than just competitions -
                they're catalysts for innovation, learning, and community
                building. Our mission is to make these opportunities accessible
                to everyone in Saudi Arabia and the broader GCC region.
              </p>
              <p className="text-lg text-muted-foreground mb-6">
                In alignment with Saudi Vision 2030, we're dedicated to
                nurturing the next generation of tech talent and helping
                organizations find innovative solutions to real-world
                challenges.
              </p>
              <div className="space-y-3">
                {[
                  "Centralized platform for all hackathons",
                  "Support for both local and international events",
                  "Tools for organizations to reach talented developers",
                  "Resources and guidance for first-time participants",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <Rocket className="h-32 w-32 text-primary/50" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Our Values</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything we do is guided by a set of core values that reflect
              our commitment to the developer community.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value) => (
              <Card key={value.title}>
                <CardContent className="p-6">
                  <div className="p-3 rounded-full bg-primary/10 w-fit mb-4">
                    <value.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Meet Our Team</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A passionate team dedicated to building the best hackathon
              platform for Saudi Arabia.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {team.map((member) => (
              <Card key={member.name}>
                <CardContent className="p-6 text-center">
                  <div className="h-20 w-20 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">
                      {member.name[0]}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold">{member.name}</h3>
                  <p className="text-primary text-sm mb-2">{member.role}</p>
                  <p className="text-muted-foreground text-sm">{member.bio}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of developers discovering amazing hackathon
            opportunities in Saudi Arabia.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/hackathons">
                Browse Hackathons
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              asChild
            >
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
