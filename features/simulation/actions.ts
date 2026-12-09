"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { openingFor, scenarioFromRow } from "@/lib/simulation/engine";
import { finalizeSimulationSession } from "@/lib/simulation/finish";

export async function startSimulationSession(formData: FormData) {
  const user = await requireUser();
  const scenarioId = String(formData.get("scenarioId") ?? "");
  const minutes = Math.min(15, Math.max(5, Number(formData.get("minutes") ?? 15) || 15));
  if (!scenarioId) throw new Error("请选择一个面试场景。");

  const row = await prisma.scenario.findUnique({ where: { id: scenarioId } });
  if (!row) throw new Error("面试场景不存在。");
  const scenario = scenarioFromRow(row);

  const cutoff = new Date(Date.now() - minutes * 60 * 1000);
  await prisma.session.updateMany({
    where: {
      userId: user.id,
      scenarioId,
      mode: "simulation",
      status: "in_progress",
      startedAt: { lt: cutoff },
    },
    data: { status: "failed", endedAt: new Date() },
  });

  const recent = await prisma.session.findFirst({
    where: {
      userId: user.id,
      scenarioId,
      mode: "simulation",
      status: "in_progress",
      startedAt: { gte: cutoff },
    },
    orderBy: { startedAt: "desc" },
  });
  if (recent) redirect(`/simulation/${recent.id}`);

  const session = await prisma.session.create({
    data: {
      userId: user.id,
      mode: "simulation",
      status: "in_progress",
      title: `${scenario.mode}面 · ${scenario.title.split("·")[0]?.trim() ?? scenario.title}`,
      scenarioId,
      startedAt: new Date(),
      traceJson: JSON.stringify([
        { type: "simulation_start", at: new Date().toISOString(), plannedMinutes: minutes, scenario: scenario.slug },
      ]),
    },
  });

  await prisma.turn.create({
    data: {
      sessionId: session.id,
      role: "interviewer",
      text: openingFor(scenario, user.name),
      seq: 0,
      scoresJson: "{}",
    },
  });

  revalidatePath("/simulation");
  redirect(`/simulation/${session.id}`);
}

export async function finishSimulationSession(formData: FormData) {
  const user = await requireUser();
  const sessionId = String(formData.get("sessionId") ?? "");
  if (!sessionId) throw new Error("缺少面试房间。");
  const result = await finalizeSimulationSession(user.id, sessionId);
  revalidatePath("/simulation");
  revalidatePath(`/sessions/${result.id}`);
  redirect(`/sessions/${result.id}`);
}
