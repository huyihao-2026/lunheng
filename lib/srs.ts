export type SrsState = {
  ease: number;
  interval: number;
  reps: number;
  lapses: number;
};

export type SrsQuality = 0 | 3 | 5;

export type SrsResult = SrsState & {
  status: "new" | "review" | "mastered";
  dueInDays: number;
};

/**
 * SM-2（简化版，适合口语/词汇自评三档）：
 * q<3：重新开始，间隔 1 天，ease 降低；
 * q>=3：reps+1，间隔 1 → 3 → interval*ease，ease 随表现微调；
 * q=5 且连续 3 次：标记 mastered。
 */
export function scheduleReview(state: SrsState, quality: SrsQuality): SrsResult {
  let { ease, interval, reps, lapses } = state;
  if (quality < 3) {
    reps = 0;
    lapses += 1;
    interval = 1;
    ease = Math.max(1.3, ease - 0.2);
  } else {
    reps += 1;
    if (reps === 1) interval = 1;
    else if (reps === 2) interval = 3;
    else interval = Math.max(1, Math.round(interval * ease));
    ease = Math.min(3, ease + 0.1 - (5 - quality) * 0.08);
  }
  const status = quality === 5 && reps >= 3 ? "mastered" : reps === 0 ? "new" : "review";
  return {
    ease: Math.round(ease * 100) / 100,
    interval,
    reps,
    lapses,
    status,
    dueInDays: interval,
  };
}

export function addDays(base: Date, days: number) {
  return new Date(base.getTime() + days * 86_400_000);
}
