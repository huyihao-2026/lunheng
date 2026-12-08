import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session";
import { putAvatar, readAvatar } from "@/lib/storage/avatar-store";
import { takeRateLimit } from "@/lib/asr/transcribe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await requireUser();
  if (!takeRateLimit(`avatar:${user.id}`, 10, 60_000)) {
    return NextResponse.json({ error: "上传太频繁，请稍后再试。" }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { dataUrl?: unknown } | null;
  const dataUrl = typeof body?.dataUrl === "string" ? body.dataUrl : "";
  if (!dataUrl) {
    return NextResponse.json({ error: "缺少图片数据。" }, { status: 400 });
  }
  const key = await putAvatar(user.id, dataUrl);
  if (!key) {
    // 本地 / Docker / 未绑定 R2 的部署：保持旧行为（data URI 存库）。
    return NextResponse.json({ stored: false, url: null });
  }
  return NextResponse.json({ stored: true, url: `/api/avatar?key=${encodeURIComponent(key)}` });
}

export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key") ?? "";
  const object = await readAvatar(key);
  if (!object) {
    return NextResponse.json({ error: "头像不存在或当前环境未配置 R2。" }, { status: 404 });
  }
  return new NextResponse(object.bytes, {
    headers: {
      "Content-Type": object.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
