import type { Metadata } from "next";
import Link from "next/link";
import { DEPARTMENTS, HALLS, LANDMARKS, ROLES } from "@amu/config";
import type { Role } from "@amu/shared";
import { Stat } from "@amu/ui";
import { DirectoryExplorer, type DirectoryInitialFilters } from "@/components/directory/DirectoryExplorer";
import { PEOPLE } from "@/directory-services/people";

export const metadata: Metadata = {
  title: "Alig directory",
  description:
    "Find students, alumni, faculty and staff by hall, department, batch and city. Filter for mentors and NRSC day scholars.",
};

function parseRole(value?: string): Role | "all" {
  return ROLES.some((role) => role.id === value) ? (value as Role) : "all";
}

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

  const initial: DirectoryInitialFilters = {
    q: first(params.q) ?? "",
    role: parseRole(first(params.role)),
    hallId: first(params.hall),
    departmentId: first(params.department),
    batchYear: first(params.batch),
    mentorOnly: first(params.mentor) === "1",
  };

  return (
    <main className="container-page py-8">
      <div className="two-col items-end">
        <div>
          <p className="eyebrow">Directory services · Phase 1</p>
          <h1 className="mt-1 display-title text-4xl sm:text-5xl">Every Alig, findable.</h1>
          <p className="mt-3 max-w-2xl text-ink-600">
            Filter the whole campus by hall, department, batch and city. NRSC day
            scholars sit alongside hostellers. Everyone verified gets a badge — no
            badge, no false claim.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/directory?view=halls" className="chip">
            <span aria-hidden>▲</span> Hall view
          </Link>
          <Link href="/directory?mentor=1" className="chip">
            <span aria-hidden>☕</span> Mentors only
          </Link>
          <Link href="/campus?zone=sulaiman-hall" className="chip">
            <span aria-hidden>◈</span> Walk Sulaiman Hall
          </Link>
        </div>
      </div>

      <div className="my-6 grid grid-cols-2 gap-4 border-y border-sand-700/15 py-5 sm:grid-cols-4">
        <Stat value={`${PEOPLE.length}`} label="Profiles in demo" hint="Seeded for the preview" />
        <Stat value={`${HALLS.length}`} label="Halls & NRSC" />
        <Stat value={`${DEPARTMENTS.length}`} label="Departments" hint="Across 10 faculties" />
        <Stat value={`${LANDMARKS.length}`} label="Campus rooms" hint="Every building is a room" />
      </div>

      <DirectoryExplorer initial={initial} />
    </main>
  );
}
