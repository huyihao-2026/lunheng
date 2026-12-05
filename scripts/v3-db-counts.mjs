import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const demo = await prisma.user.findUnique({
  where: { email: "demo@lunheng.app" },
  select: { name: true, isDemo: true, streak: true, weeklyScore: true, level: true },
});
const counts = {
  users: await prisma.user.count(),
  demoUsers: await prisma.user.count({ where: { isDemo: true } }),
  concepts: await prisma.concept.count(),
  scenarios: await prisma.scenario.count(),
  words: await prisma.word.count(),
  topics: await prisma.topic.count(),
};
console.log(JSON.stringify({ counts, demo }, null, 2));
await prisma.$disconnect();
