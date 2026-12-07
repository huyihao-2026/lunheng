import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import {
  liveScoresFromAnswers,
  scenarioFromRow,
} from "@/lib/simulation/engine";
import { nextInterviewerReplyAI } from "@/lib/ai/interviewer";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const runtime = "nodejs";

const bodySchema = z.object({
  answer: z.string().trim().min(1).max(4000),
  durationSec: z.number().min(0).max(300),
  pauses: z
    .array(
      z.object({
        start: z.number().min(0).max(600),
        end: z.number().min(0).max(600),
        duration: z.number().min(0).max(120),
      }),
    )
    .max(200)
    .default([]),
});

function sse(data: unknown) {
  return `data: ${JSON.stringify(data)}\n\n`;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体不是 JSON" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "回答不完整" }, { status: 400 });
  }

  const session = await prisma.session.findFirst({
    where: { id, userId: user.id, mode: "simulation" },
    include: { scenario: true, turns: { orderBy: { seq: "asc" } } },
  });
  if (!session || !session.scenario) {
    return NextResponse.json({ error: "面试不存在" }, { status: 404 });
  }
  if (session.status === "completed") {
    return NextResponse.json({ error: "面试已结束", reportUrl: `/sessions/${session.id}` }, { status: 409 });
  }

  const scenario = scenarioFromRow(session.scenario);
  const priorAnswers = session.turns.filter((t) => t.role === "user").map((t) => t.text);
  const answers = [...priorAnswers, parsed.data.answer];

  await prisma.turn.create({
    data: {
      sessionId: session.id,
      role: "user",
      text: parsed.data.answer,
      seq: session.turns.length,
      startMs: Math.max(0, Math.round((Date.now() - session.startedAt.getTime() - parsed.data.durationSec * 1000))),
      endMs: Math.round(Date.now() - session.startedAt.getTime()),
      scoresJson: JSON.stringify({ durationSec: parsed.data.durationSec, pauses: parsed.data.pauses.length }),
    },
  });

  await prisma.session.update({
    where: { id: session.id },
    data: {
      transcript: answers.join("\n"),
      durationSec: Math.max(0, Math.round((Date.now() - session.startedAt.getTime()) / 1000)),
    },
  });

  const reply = await nextInterviewerReplyAI(scenario, answers, parsed.data.answer, user.id);
  const scores = liveScoresFromAnswers(answers);
  const encoder = new TextEncoder();
  const nextSeq = session.turns.length + 1;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        controller.enqueue(encoder.encode(sse({ type: "start", round: reply.round, isFollowUp: reply.isFollowUp, provider: reply.provider })));
        await sleep(180);
        const chunks = reply.text.match(/.{1,6}/gs) ?? [reply.text];
        for (const chunk of chunks) {
          if (request.signal.aborted) break;
          controller.enqueue(encoder.encode(sse({ type: "delta", text: chunk })));
          await sleep(22);
        }
      } catch {
        // 流中断时仍尝试保存完整回复，避免会话记录半截。
      }

      try {
        const saved = await prisma.turn.create({
          data: {
            sessionId: session.id,
            role: "interviewer",
            text: reply.text,
            seq: nextSeq,
            scoresJson: JSON.stringify(scores),
          },
        });
        await prisma.session.update({
          where: { id: session.id },
          data: {
            traceJson: JSON.stringify([
              ...(() => {
                try {
                  const value = JSON.parse(session.traceJson) as unknown;
                  return Array.isArray(value) ? value : [];
                } catch {
                  return [];
                }
              })(),
              { type: "turn", at: new Date().toISOString(), round: reply.round, engine: reply.provider === "openai" ? "deepseek" : "deterministic-mock", provider: reply.provider },
            ]),
          },
        });
        controller.enqueue(
          encoder.encode(
            sse({
              type: "done",
              message: {
                id: saved.id,
                role: "interviewer",
                text: reply.text,
                seq: nextSeq,
                createdAt: saved.createdAt.toISOString(),
              },
              scores,
              hint: reply.hint,
              round: reply.round,
              isFollowUp: reply.isFollowUp,
              provider: reply.provider,
            }),
          ),
        );
      } catch {
        controller.enqueue(encoder.encode(sse({ type: "error", message: "面试官回复保存失败" })));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
