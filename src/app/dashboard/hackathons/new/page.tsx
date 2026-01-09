import { db } from "@/lib/db";
import HackathonForm from "@/components/dashboard/hackathon-form";

export default async function NewHackathonPage() {
  const categories = await db.category.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
    },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <HackathonForm categories={categories} />
    </div>
  );
}
