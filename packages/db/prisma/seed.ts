import { PrismaClient } from "@prisma/client";
import { DEPARTMENTS, EVENTS, HALLS, QUESTS } from "@amu/config";

const db = new PrismaClient();

const QUEST_CATEGORY = {
  mentorship: "MENTORSHIP",
  referral: "REFERRAL",
  memory: "MEMORY",
  event: "EVENT",
  study: "STUDY",
} as const;

const EVENT_KIND = {
  "town-hall": "TOWN_HALL",
  mushaira: "MUSHAIRA",
  fest: "FEST",
  lecture: "LECTURE",
  reunion: "REUNION",
  sports: "SPORTS",
  "city-meet": "CITY_MEET",
  heritage: "HERITAGE",
} as const;

async function main() {
  console.log("Seeding halls…");
  for (const hall of HALLS) {
    await db.hall.upsert({
      where: { id: hall.id },
      update: {
        name: hall.name,
        shortName: hall.shortName,
        kind: hall.kind === "men" ? "MEN" : hall.kind === "women" ? "WOMEN" : "NRSC",
        color: hall.color,
        vibe: hall.vibe,
        blurb: hall.blurb,
      },
      create: {
        id: hall.id,
        name: hall.name,
        shortName: hall.shortName,
        kind: hall.kind === "men" ? "MEN" : hall.kind === "women" ? "WOMEN" : "NRSC",
        color: hall.color,
        vibe: hall.vibe,
        blurb: hall.blurb,
      },
    });
  }

  console.log("Seeding departments…");
  for (const department of DEPARTMENTS) {
    await db.department.upsert({
      where: { id: department.id },
      update: {
        name: department.name,
        shortName: department.shortName,
        facultyKind: department.facultyKind,
        landmarkId: department.landmarkId,
        blurb: department.blurb,
      },
      create: {
        id: department.id,
        name: department.name,
        shortName: department.shortName,
        facultyKind: department.facultyKind,
        landmarkId: department.landmarkId,
        blurb: department.blurb,
      },
    });
  }

  console.log("Seeding quests…");
  for (const quest of QUESTS) {
    await db.quest.upsert({
      where: { id: quest.id },
      update: {
        category: QUEST_CATEGORY[quest.category],
        title: quest.title,
        blurb: quest.blurb,
        xp: quest.xp,
        effortMinutes: quest.effortMinutes,
        repeatable: quest.repeatable,
        cadence: quest.cadence,
        verification: quest.verification,
        landmarkId: quest.landmarkId,
        active: true,
      },
      create: {
        id: quest.id,
        category: QUEST_CATEGORY[quest.category],
        title: quest.title,
        blurb: quest.blurb,
        xp: quest.xp,
        effortMinutes: quest.effortMinutes,
        repeatable: quest.repeatable,
        cadence: quest.cadence,
        verification: quest.verification,
        landmarkId: quest.landmarkId,
      },
    });
  }

  console.log("Seeding events…");
  for (const event of EVENTS) {
    await db.event.upsert({
      where: { id: event.id },
      update: {
        title: event.title,
        kind: EVENT_KIND[event.kind],
        landmarkId: event.landmarkId,
        startsAt: new Date(event.startsAt),
        endsAt: new Date(event.endsAt),
        description: event.description,
        capacity: event.capacity,
        streaming: event.streaming,
      },
      create: {
        id: event.id,
        title: event.title,
        kind: EVENT_KIND[event.kind],
        landmarkId: event.landmarkId,
        startsAt: new Date(event.startsAt),
        endsAt: new Date(event.endsAt),
        description: event.description,
        capacity: event.capacity,
        streaming: event.streaming,
      },
    });
  }

  // A staff account that owns seeded community content until real authors
  // replace it. Never used for login.
  const system = await db.user.upsert({
    where: { email: "alumni-office@amu-aligs.local" },
    update: {},
    create: {
      email: "alumni-office@amu-aligs.local",
      name: "Alumni Office",
      role: "STAFF",
      verified: true,
      headline: "Official campus & alumni desk",
    },
  });

  console.log(`Seed complete. System author: ${system.id}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
