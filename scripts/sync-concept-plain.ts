import { PrismaClient } from "@prisma/client";
import { deepConceptsA } from "../prisma/seed-data/concepts-deep-a";
import { deepConceptsB } from "../prisma/seed-data/concepts-deep-b";

const prisma = new PrismaClient();

async function main() {
  const seeds = [...deepConceptsA, ...deepConceptsB];
  let updated = 0;
  for (const seed of seeds) {
    if (!seed.content.plain) continue;
    const row = await prisma.concept.findUnique({
      where: { slug: seed.slug },
      select: { id: true, contentJson: true },
    });
    if (!row) continue;
    let content: Record<string, unknown>;
    try {
      content = JSON.parse(row.contentJson) as Record<string, unknown>;
    } catch {
      continue;
    }
    if (content.plain === seed.content.plain) continue;
    content.plain = seed.content.plain;
    await prisma.concept.update({ where: { id: row.id }, data: { contentJson: JSON.stringify(content) } });
    updated += 1;
  }
  console.log(`updated ${updated} concepts with plain explanation`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
