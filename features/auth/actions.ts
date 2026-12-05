"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSessionCookie, destroySessionCookie, hashPassword, verifyPassword } from "@/lib/auth";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { DEMO_EMAIL, DEMO_NAME, DEMO_PASSWORD } from "@/lib/constants";

export type AuthState = { error?: string; fieldErrors?: Record<string, string[]> } | null;

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors, error: parsed.error.issues[0]?.message };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) return { error: "邮箱或密码不正确" };
  const ok = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!ok) return { error: "邮箱或密码不正确" };

  await createSessionCookie({ sub: user.id, email: user.email, name: user.name });
  redirect("/practice");
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors, error: parsed.error.issues[0]?.message };
  }

  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return { error: "这个邮箱已经注册过了，直接登录即可" };

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      avatarSeed: "",
      settingsJson: JSON.stringify({ reminder: "21:00", autoReview: true }),
    },
  });

  await createSessionCookie({ sub: user.id, email: user.email, name: user.name });
  redirect("/onboarding");
}

/** 确保 Demo 用户存在、已改名、并写入登录 Cookie。不负责跳转。 */
async function ensureDemoSession() {
  let user = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: DEMO_EMAIL,
        name: DEMO_NAME,
        passwordHash: await hashPassword(DEMO_PASSWORD),
        school: "中山大学",
        major: "传播学",
        grade: "大三",
        city: "广州",
        bio: "想把话说清楚的人。目前在练「先给判断，再给理由」。",
        goalsJson: JSON.stringify(["表达", "面试", "英语"]),
        streak: 12,
        longestStreak: 21,
        weeklyScore: 812,
        level: 7,
        dailyMinutes: 15,
        englishTarget: "CET6",
        wordGroupSize: 20,
        isDemo: true,
      },
    });
  } else if (user.isDemo && user.name !== DEMO_NAME) {
    // 只给 Demo 用户改名；真实用户占用同邮箱时保持其昵称与数据不变
    user = await prisma.user.update({ where: { id: user.id }, data: { name: DEMO_NAME } });
  }
  await createSessionCookie({ sub: user.id, email: user.email, name: user.name });
}

export async function demoLoginAction() {
  await ensureDemoSession();
  redirect("/practice");
}

/** 供 useActionState 使用：失败时返回可 toast 的错误，成功直接跳转。 */
export async function demoLoginStateAction(_prev: AuthState): Promise<AuthState> {
  try {
    await ensureDemoSession();
  } catch (error) {
    console.error("[demo-login]", error);
    return { error: "演示账号暂时不可用，请稍后再试。" };
  }
  redirect("/practice");
}


export async function logoutAction() {
  await destroySessionCookie();
  redirect("/");
}
