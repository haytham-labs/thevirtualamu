import type { Metadata } from "next";
import { ThoughtsClient } from "@/components/community/ThoughtsClient";

export const metadata: Metadata = {
  title: "The Chowk — campus thoughts",
  description:
    "Short thoughts pinned to the places that made them: Duck Point, Strachey Hall, Sheru Tea Stall, the Maulana Azad Library and the rest of the AMU campus.",
};

export default async function ThoughtsPage({
  searchParams,
}: {
  searchParams: Promise<{ place?: string }>;
}) {
  const params = await searchParams;
  return (
    <main>
      <ThoughtsClient initialPlace={params.place} />
    </main>
  );
}
