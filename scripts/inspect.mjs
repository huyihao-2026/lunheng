import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const chen = await prisma.user.findMany({ where: { name: "演示账号01" }, select: { id: true, name: true, weeklyScore: true, streak: true } });
const top = await prisma.user.findMany({ orderBy: [{ weeklyScore: "desc" }, { id: "asc" }], take: 10, select: { id: true, name: true, weeklyScore: true, streak: true } });
console.log(chen);
console.log(top);
await prisma.$disconnect();
