"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { safeParseJson } from "@/lib/utils";

const AVATAR_PREFIX = /^data:image\/(jpeg|png|webp);base64,/;
const MAX_AVATAR_BYTES = 120 * 1024;

/** 校验 data URL 头像：只允许 jpeg/png/webp 的 base64，解码后 ≤120KB。 */
function normalizeAvatar(raw: string | undefined): string | null | "invalid" {
  const value = (raw ?? "").trim();
  if (!value) return null;
  if (!AVATAR_PREFIX.test(value)) return "invalid";
  const base64 = value.replace(AVATAR_PREFIX, "");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) return "invalid";
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const bytes = Math.floor((base64.length * 3) / 4) - padding;
  if (bytes <= 0 || bytes > MAX_AVATAR_BYTES) return "invalid";
  return value;
}

const profileSchema = z.object({
  name: z.string().trim().min(1, "昵称不能为空").max(24),
  gender: z.string().trim().max(12).optional().default(""),
  grade: z.string().trim().max(24).optional().default(""),
  city: z.string().trim().max(24).optional().default(""),
  school: z.string().trim().max(48).optional().default(""),
  major: z.string().trim().max(48).optional().default(""),
  bio: z.string().trim().max(120).optional().default(""),
  avatarUrl: z.string().optional().default(""),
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
  const avatar = normalizeAvatar(parsed.data.avatarUrl);
  if (avatar === "invalid") {
    redirect("/profile?error=avatar");
  }
  const updated = await prisma.user
    .update({
      where: { id: user.id },
      data: {
        name: parsed.data.name,
        gender: parsed.data.gender || null,
        grade: parsed.data.grade || null,
        city: parsed.data.city || null,
        school: parsed.data.school || null,
        major: parsed.data.major || null,
        bio: parsed.data.bio || null,
        avatarUrl: avatar,
      },
    })
    .catch((error: unknown) => {
      console.error("[profile] update failed", error);
      return null;
    });
  if (!updated) {
    redirect("/profile?error=save");
  }
  revalidatePath("/profile");
  revalidatePath("/practice");
  redirect("/profile?saved=profile");
}

export async function updateSettingsAction(formData: FormData) {
  const user = await requireUser();
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    // 不要在校验失败时 revalidatePath：同一路由的 RSC 缓存被失效后再 redirect，
    // 生产构建下可能让页面只渲染 layout、内容为空。错误页只需要 query 参数。
    redirect("/settings/invalid");
  }
  const raw = safeParseJson<Record<string, unknown>>(user.settingsJson, {});
  const updated = await prisma.user
    .update({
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
    })
    .catch((error: unknown) => {
      console.error("[settings] update failed", error);
      return null;
    });
  if (!updated) {
    redirect("/settings?error=save");
  }
  revalidatePath("/settings");
  revalidatePath("/profile");
  revalidatePath("/practice");
  revalidatePath("/english/vocabulary");
  redirect("/settings?saved=1");
}
