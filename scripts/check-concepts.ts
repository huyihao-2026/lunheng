import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const TARGETS: Record<string, number> = {
  政治哲学: 52,
  逻辑与论证: 52,
  经济学: 52,
  心理学: 52,
  英语表达: 52,
  语言学: 50,
  社会学: 50,
};

async function main() {
  const concepts = await prisma.concept.findMany({
    select: { slug: true, title: true, depth: true, domainsJson: true, sourcesJson: true },
  });
  const counts: Record<string, number> = {};
  for (const concept of concepts) {
    let domains: string[] = [];
    try {
      domains = JSON.parse(concept.domainsJson) as string[];
    } catch {
      domains = [];
    }
    for (const domain of domains) counts[domain] = (counts[domain] ?? 0) + 1;
  }
  const deep = concepts.filter((concept) => concept.depth === "deep").length;
  const slugs = new Set(concepts.map((concept) => concept.slug));
  const titles = new Set(concepts.map((concept) => concept.title));
  const missingSources = concepts.filter((concept) => {
    try {
      return (JSON.parse(concept.sourcesJson) as unknown[]).length === 0;
    } catch {
      return true;
    }
  }).length;

  const domainOk = Object.entries(TARGETS).every(([domain, target]) => counts[domain] === target);
  const ok =
    concepts.length === 360 &&
    deep >= 60 &&
    slugs.size === concepts.length &&
    titles.size === concepts.length &&
    missingSources === 0 &&
    domainOk;

  console.log(JSON.stringify({ total: concepts.length, deep, uniqueSlugs: slugs.size, uniqueTitles: titles.size, missingSources, counts, ok }, null, 2));
  if (!ok) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
