"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { addDays, scheduleReview } from "@/lib/srs";
import { requireUser } from "@/lib/session";

const reviewSchema = z.object({
  wordId: z.string().min(1),
  quality: z.union([z.literal(0), z.literal(3), z.literal(5)]),
});

export type ReviewWordResult = {
  ok: boolean;
  status?: "new" | "review" | "mastered";
  dueAt?: string;
  interval?: number;
  error?: string;
};

/** SM-2 简化版：0 不认识 / 3 模糊 / 5 认识。 */
export async function reviewWord(input: { wordId: string; quality: 0 | 3 | 5 }): Promise<ReviewWordResult> {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "参数不合法" };
  const user = await requireUser();
  const word = await prisma.word.findUnique({ where: { id: parsed.data.wordId } });
  if (!word) return { ok: false, error: "单词不存在" };

  const prev = await prisma.wordProgress.findUnique({
    where: { userId_wordId: { userId: user.id, wordId: word.id } },
  });
  const quality = parsed.data.quality;
  const next = scheduleReview(
    {
      ease: prev?.ease ?? 2.5,
      interval: prev?.interval ?? 0,
      reps: prev?.reps ?? 0,
      lapses: prev?.lapses ?? 0,
    },
    quality,
  );
  const { ease, interval, reps, lapses, status } = next;
  const dueAt = addDays(new Date(), next.dueInDays);

  try {
    await prisma.wordProgress.upsert({
      where: { userId_wordId: { userId: user.id, wordId: word.id } },
      create: { userId: user.id, wordId: word.id, status, ease, interval, dueAt, reps, lapses },
      update: { status, ease, interval, dueAt, reps, lapses },
    });
    // D1 不支持 Prisma 交互式事务；进度落库后再写审计记录，失败也不回滚已学进度。
    await prisma.review
      .create({
        data: {
          userId: user.id,
          wordId: word.id,
          dueAt,
          interval,
          ease,
          reps,
          lapses,
          lastQuality: quality,
        },
      })
      .catch((error) => {
        console.error("review log failed", error);
      });
  } catch (error) {
    console.error("word progress failed", error);
    return { ok: false, error: "保存失败，请重试" };
  }

  try {
    revalidatePath("/english/vocabulary");
  } catch (error) {
    console.error("vocabulary revalidate failed", error);
  }
  return { ok: true, status, dueAt: dueAt.toISOString(), interval };
}
