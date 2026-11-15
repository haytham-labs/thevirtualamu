import type { Metadata } from "next";
import { CampusClient } from "@/components/ui-overlays/CampusClient";

export const metadata: Metadata = {
  title: "Campus map",
  description:
    "Walk the isometric AMU campus: Bab-e-Syed, Strachey Hall, Maulana Azad Library, Sulaiman Hall, the faculties and the Central Canteen chai tables.",
};

export default async function CampusPage({
  searchParams,
}: {
  searchParams: Promise<{ zone?: string; table?: string }>;
}) {
  const params = await searchParams;
  return (
    <main>
      <h1 className="sr-only">The Virtual AMU interactive campus map</h1>
      <CampusClient initialZone={params.zone} />
    </main>
  );
}
