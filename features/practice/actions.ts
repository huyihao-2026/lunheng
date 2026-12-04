"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

export async function startConceptSession(conceptId: string) {
  const user = await requireUser();
  const concept = await prisma.concept.findUnique({ where: { id: conceptId } });
  if (!concept) throw new Error("概念不存在");

  const existing = await prisma.session.findFirst({
    where: { userId: user.id, conceptId, status: "in_progress" },
    orderBy: { createdAt: "desc" },
  });
  if (existing) redirect(`/training/${concept.slug}?session=${existing.id}`);

  const session = await prisma.session.create({
    data: {
      userId: user.id,
      mode: "training",
      status: "in_progress",
      title: concept.title,
      conceptId: concept.id,
      traceJson: JSON.stringify([{ type: "start", at: new Date().toISOString(), source: "practice_home" }]),
    },
  });
  redirect(`/training/${concept.slug}?session=${session.id}`);
}

export async function startConceptSessionForm(formData: FormData) {
  const conceptId = String(formData.get("conceptId") ?? "");
  if (!conceptId) throw new Error("缺少概念");
  await startConceptSession(conceptId);
}

export async function startRandomTopicSession(topicId: string) {
  const user = await requireUser();
  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) throw new Error("话题不存在");

  const session = await prisma.session.create({
    data: {
      userId: user.id,
      mode: "simulation",
      status: "in_progress",
      title: topic.title,
      topicId: topic.id,
      traceJson: JSON.stringify([{ type: "start", at: new Date().toISOString(), source: "topic" }]),
    },
  });
  redirect(`/training/topic?session=${session.id}`);
}
