import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { finalizeSimulationSession } from "@/lib/simulation/finish";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const { id } = await params;
  try {
    const result = await finalizeSimulationSession(user.id, id);
    return NextResponse.json({ ok: true, reportUrl: `/sessions/${result.id}`, overall: result.overall ?? null });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "结束面试失败" }, { status: 400 });
  }
}
