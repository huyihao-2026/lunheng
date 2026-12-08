import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { checkAsrHealth } from "@/lib/asr/transcribe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ code: "UNAUTHORIZED", message: "请先登录。" }, { status: 401 });
  const health = await checkAsrHealth();
  return NextResponse.json(health, {
    status: health.ok ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
