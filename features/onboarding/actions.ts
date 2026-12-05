"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { onboardingSchema } from "@/lib/validations/auth";
import { safeParseJson } from "@/lib/utils";

export type OnboardingState = { error?: string } | null;

export async function completeOnboardingAction(
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const user = await requireUser();
  const parsed = onboardingSchema.safeParse({
    goals: formData.getAll("goals"),
    dailyMinutes: formData.get("dailyMinutes"),
    level: formData.get("level"),
    wordGroupSize: formData.get("wordGroupSize"),
    difficulty: formData.get("difficulty"),
    reminder: formData.get("reminder") || "21:00",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "请检查填写内容" };
  }

  const settings = safeParseJson<Record<string, unknown>>(user.settingsJson, {});
  await prisma.user.update({
    where: { id: user.id },
    data: {
      goalsJson: JSON.stringify(parsed.data.goals),
      dailyMinutes: parsed.data.dailyMinutes,
      englishTarget: parsed.data.level,
      englishLevel: parsed.data.level,
      wordGroupSize: parsed.data.wordGroupSize,
      conceptDifficulty: parsed.data.difficulty,
      settingsJson: JSON.stringify({
        ...settings,
        reminder: parsed.data.reminder,
        autoReview: true,
        publicLeaderboard: true,
      }),
    },
  });

  redirect("/practice?welcome=1");
}
