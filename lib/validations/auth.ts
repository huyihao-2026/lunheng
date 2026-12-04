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
  dailyMinutes: z.coerce.number().int().min(5).max(60),
  level: z.enum(["A2", "B1", "B2", "C1"]),
  difficulty: z.enum(["入门", "严肃", "学术"]),
  reminder: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
