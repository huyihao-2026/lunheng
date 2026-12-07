import { z } from "zod";

export const curatorOutputSchema = z.object({
  conceptSlug: z.string().min(1).max(120),
  reason: z.string().min(6).max(160),
  focus: z.string().min(4).max(100),
});

export const coachOutputSchema = z.object({
  brief: z.string().min(10).max(160),
  example: z.string().min(8).max(200),
  question: z.string().min(6).max(120),
});

export const interviewerOutputSchema = z.object({
  question: z.string().min(4).max(500),
  pressure: z.boolean(),
  reason: z.string().min(4).max(160),
});

export const judgeEnhancementSchema = z.object({
  summary: z.string().min(8).max(160),
  nextAction: z.string().min(6).max(160),
  rewrite: z
    .array(
      z.object({
        original: z.string().min(1).max(500),
        improved: z.string().min(1).max(500),
        note: z.string().min(1).max(100),
      }),
    )
    .max(3),
});

export const tutorOutputSchema = z.object({
  corrections: z
    .array(
      z.object({
        phrase: z.string().min(1).max(80),
        issue: z.string().min(2).max(120),
        fix: z.string().min(2).max(160),
      }),
    )
    .max(3),
  pronunciationTip: z.string().min(4).max(160),
  rewrite: z.string().min(4).max(240),
});

export const librarianOutputSchema = z.object({
  answer: z.string().min(8).max(1800),
  citationIndexes: z.array(z.number().int().min(1).max(20)).max(8),
});

export const guardianDecisionSchema = z.object({
  safe: z.boolean(),
  reason: z.string().min(2).max(200),
  revised: z.string().max(2000).optional(),
});

export type CuratorOutput = z.infer<typeof curatorOutputSchema>;
export type CoachOutput = z.infer<typeof coachOutputSchema>;
export type InterviewerOutput = z.infer<typeof interviewerOutputSchema>;
export type JudgeEnhancement = z.infer<typeof judgeEnhancementSchema>;
export type TutorOutput = z.infer<typeof tutorOutputSchema>;
export type LibrarianOutput = z.infer<typeof librarianOutputSchema>;
export type GuardianDecision = z.infer<typeof guardianDecisionSchema>;
