import "server-only";

import { prisma } from "@/lib/db";
import { safeParseJson } from "@/lib/utils";

export type KnowledgeSort = "all" | "recent" | "mastery";

export async function getKnowledgeHome(
  userId: string,
  options: { q?: string; domain?: string; sort?: KnowledgeSort } = {},
) {
  const q = options.q?.trim() ?? "";
  const domain = options.domain?.trim() ?? "";
  const sort: KnowledgeSort = options.sort === "mastery" ? "mastery" : options.sort === "recent" ? "recent" : "all";

  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const [conceptRows, notes, due, recent, recentConcepts, weeklyCustom, progressRows] = await Promise.all([
    prisma.concept.findMany({
      orderBy: { order: "asc" },
    }),
    prisma.note.findMany({
      where: { userId },
      select: { id: true, title: true, updatedAt: true, createdAt: true, conceptId: true },
    }),
    prisma.conceptProgress.findMany({
      where: { userId, nextReviewAt: { lte: new Date() } },
      include: { concept: true },
      orderBy: { nextReviewAt: "asc" },
      take: 6,
    }),
    prisma.session.findMany({
      where: { userId, status: "completed" },
      include: { concept: true, topic: true },
      orderBy: { startedAt: "desc" },
      take: 6,
    }),
    prisma.concept.findMany({
      where: { reviewed: false },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    prisma.concept.count({ where: { reviewed: false, createdAt: { gte: weekAgo } } }),
    prisma.conceptProgress.findMany({ where: { userId } }),
  ]);
  const progressByConcept = new Map(progressRows.map((p) => [p.conceptId, p]));
  const concepts = conceptRows.map((concept) => {
    const progress = progressByConcept.get(concept.id);
    return { ...concept, progress: progress ? [progress] : [] };
  });
  const weeklyNew = weeklyCustom + notes.filter((n) => n.createdAt >= weekAgo).length;

  const categories = new Map<string, number>();
  for (const c of concepts) {
    const domains = safeParseJson<string[]>(c.domainsJson, [c.domain]);
    for (const d of domains.length ? domains : [c.domain]) categories.set(d, (categories.get(d) ?? 0) + 1);
  }

  const filtered = concepts.filter((c) => {
    if (domain && !safeParseJson<string[]>(c.domainsJson, [c.domain]).includes(domain)) return false;
    if (!q) return true;
    const hay = `${c.title} ${c.titleEn} ${c.oneLiner} ${c.tagsJson}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  filtered.sort((a, b) => {
    const pa = a.progress[0];
    const pb = b.progress[0];
    if (sort === "mastery") return (pa?.mastery ?? 0) - (pb?.mastery ?? 0);
    if (sort === "recent") {
      const ta = pa?.lastPracticedAt?.getTime() ?? pa?.updatedAt.getTime() ?? 0;
      const tb = pb?.lastPracticedAt?.getTime() ?? pb?.updatedAt.getTime() ?? 0;
      return tb - ta;
    }
    return a.order - b.order;
  });

  const practiced = concepts.filter((c) => (c.progress[0]?.practiceCount ?? 0) > 0);
  const avgMastery = practiced.length
    ? Math.round(practiced.reduce((sum, c) => sum + (c.progress[0]?.mastery ?? 0), 0) / practiced.length)
    : 0;

  return {
    concepts: filtered,
    total: concepts.length,
    categories: [...categories.entries()].sort((a, b) => b[1] - a[1]),
    recentConcepts,
    weeklyNew,
    notes,
    due,
    recent,
    practiced: practiced.length,
    avgMastery,
    query: q,
    domain,
    sort,
  };
}

export async function getConceptDetail(userId: string, slug: string) {
  const concept = await prisma.concept.findUnique({
    where: { slug },
    include: {
      progress: { where: { userId }, take: 1 },
      notes: { where: { userId }, orderBy: { updatedAt: "desc" }, take: 4, include: { _count: { select: { chunks: true } } } },
    },
  });
  if (!concept) return null;
  const content = safeParseJson<Record<string, unknown>>(concept.contentJson, {});
  const relatedTitles = Array.isArray(content.related) ? content.related.filter((x): x is string => typeof x === "string") : [];
  const related = relatedTitles.length
    ? await prisma.concept.findMany({ where: { title: { in: relatedTitles } }, take: 6 })
    : [];
  return { concept, content, related };
}
