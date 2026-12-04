import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { scenarioFromRow, liveScoresFromAnswers } from "@/lib/simulation/engine";
import { SimulationRoom } from "@/features/simulation/simulation-room";

export const metadata = { title: "模拟面试 · 论衡" };

export default async function SimulationRoomPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const user = await requireUser();
  const { sessionId } = await params;
  const session = await prisma.session.findFirst({
    where: { id: sessionId, userId: user.id, mode: "simulation" },
    include: { scenario: true, turns: { orderBy: { seq: "asc" } } },
  });
  if (!session || !session.scenario) notFound();
  if (session.status === "completed") redirect(`/sessions/${session.id}`);

  const scenario = scenarioFromRow(session.scenario);
  const plannedMinutes = (() => {
    try {
      const trace = JSON.parse(session.traceJson) as { plannedMinutes?: number }[];
      return trace.find((t) => typeof t.plannedMinutes === "number")?.plannedMinutes ?? 15;
    } catch {
      return 15;
    }
  })();
  const elapsed = Math.max(0, Math.round((Date.now() - session.startedAt.getTime()) / 1000));
  const remainingSec = Math.max(0, plannedMinutes * 60 - elapsed);
  const priorAnswers = session.turns.filter((t) => t.role === "user").map((t) => t.text);
  const scores = liveScoresFromAnswers(priorAnswers);

  return (
    <SimulationRoom
      sessionId={session.id}
      scenario={scenario}
      candidateName={user.name}
      initialTurns={session.turns.map((t) => ({
        id: t.id,
        role: t.role,
        text: t.text,
        seq: t.seq,
        createdAt: t.createdAt.toISOString(),
      }))}
      remainingSec={remainingSec}
      initialScores={scores}
    />
  );
}
