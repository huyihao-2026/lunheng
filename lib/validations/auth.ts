import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("请输入有效邮箱"),
  password: z.string().min(6, "密码至少 6 位"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "请填写昵称").max(24, "昵称最多 24 个字"),
  email: z.string().trim().toLowerCase().email("请输入有效邮箱"),
  password: z.string().min(8, "密码至少 8 位").max(72, "密码最多 72 位"),
});

export const onboardingSchema = z.object({
  goals: z.array(z.string()).min(1, "至少选择一个目标").max(4),
  dailyMinutes: z.coerce.number().int().min(5, "每日目标至少 5 分钟").max(120, "每日目标最多 120 分钟"),
  level: z.enum(["CET4", "CET6"]),
  wordGroupSize: z.coerce.number().int().min(5, "每组至少 5 个词").max(50, "每组最多 50 个词"),
  difficulty: z.enum(["入门", "严肃", "学术"]),
  reminder: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "请选择有效时间")
    .default("21:00"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
