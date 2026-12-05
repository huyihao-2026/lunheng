"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

const profileSchema = z.object({
  name: z.string().trim().min(1, "昵称不能为空").max(24),
  gender: z.string().trim().max(12).optional().default(""),
  grade: z.string().trim().max(24).optional().default(""),
  city: z.string().trim().max(24).optional().default(""),
  school: z.string().trim().max(48).optional().default(""),
  major: z.string().trim().max(48).optional().default(""),
  bio: z.string().trim().max(120).optional().default(""),
});

const settingsSchema = z.object({
  dailyMinutes: z.coerce.number().int().min(5, "每日目标至少 5 分钟").max(120, "每日目标最多 120 分钟"),
  englishTarget: z.enum(["CET4", "CET6"]),
  wordGroupSize: z.coerce.number().int().min(5).max(50),
  conceptDifficulty: z.enum(["入门", "严肃", "学术"]),
  reminder: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "请选择有效时间"),
  autoReview: z.string().optional(),
  publicLeaderboard: z.string().optional(),
});

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect("/profile?error=profile");
  }
  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      gender: parsed.data.gender || null,
      grade: parsed.data.grade || null,
      city: parsed.data.city || null,
      school: parsed.data.school || null,
      major: parsed.data.major || null,
      bio: parsed.data.bio || null,
    },
  });
  revalidatePath("/profile");
  revalidatePath("/practice");
  redirect("/profile?saved=profile");
}

export async function updateSettingsAction(formData: FormData) {
  const user = await requireUser();
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect("/profile?error=settings");
  }
  const raw = user.settingsJson ? (JSON.parse(user.settingsJson) as Record<string, unknown>) : {};
  await prisma.user.update({
    where: { id: user.id },
    data: {
      dailyMinutes: parsed.data.dailyMinutes,
      englishTarget: parsed.data.englishTarget,
      englishLevel: parsed.data.englishTarget,
      wordGroupSize: parsed.data.wordGroupSize,
      conceptDifficulty: parsed.data.conceptDifficulty,
      publicLeaderboard: Boolean(parsed.data.publicLeaderboard),
      settingsJson: JSON.stringify({
        ...raw,
        reminder: parsed.data.reminder,
        autoReview: Boolean(parsed.data.autoReview),
      }),
    },
  });
  revalidatePath("/profile");
  revalidatePath("/practice");
  revalidatePath("/english/vocabulary");
  redirect("/profile?saved=settings");
}
