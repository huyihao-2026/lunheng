"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { BookOpen, Check, ChevronRight, Flame, HelpCircle, MoreHorizontal, Sparkles, Star, Volume2, X } from "lucide-react";
import { ScoreRing, Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { reviewWord } from "@/features/english/actions";
import type { VocabWord } from "@/lib/queries/english";

type Props = {
  words: VocabWord[];
  level: string;
  levelLabel: string;
  bookLabel: string;
  groupNo: number;
  groupCount: number;
  groupSize: number;
  learned: number;
  dueCount: number;
  weak: { lemma: string; lapses: number }[];
  retention: number;
  retentionDelta: number | null;
  totalWords: number;
  todayReviewed: number;
  weeklyCounts: number[];
  consecutiveWrong: number;
  streak: number;
  autoQuiz?: boolean;
};

type Status = "new" | "review" | "mastered";

const STATUS_TEXT: Record<Status, string> = { new: "新词", review: "待复习", mastered: "已掌握" };
const STATUS_DOT: Record<Status, string> = {
  new: "bg-accent",
  review: "border border-sage bg-transparent",
  mastered: "border border-[rgba(74,58,42,0.25)] bg-transparent",
};

function speak(text: string, rate = 0.9) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
}

function highlight(example: string, word: string) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = example.split(new RegExp(`(${escaped}\\w*)`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase().startsWith(word.toLowerCase()) ? (
      <mark key={i} className="rounded-[3px] bg-accent/15 px-0.5 text-ink">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function buildQuiz(words: VocabWord[]) {
  const pool = words.slice(0, 10);
  return pool.map((word, i) => {
    const others = words.filter((w) => w.id !== word.id && w.meaningZh !== word.meaningZh).map((w) => w.meaningZh);
    const options = [word.meaningZh];
    for (let k = 0; options.length < 4 && k < others.length * 2; k++) {
      const candidate = others[(i * 3 + k) % others.length];
      if (candidate && !options.includes(candidate)) options.push(candidate);
    }
    return { word, options: options.sort((a, b) => ((a.charCodeAt(1) + i) % 7) - ((b.charCodeAt(1) + i) % 7)) };
  });
}

export function VocabularyWorkspace({
  words,
  levelLabel,
  bookLabel,
  groupNo,
  groupCount,
  groupSize,
  learned,
  dueCount,
  weak,
  retention,
  retentionDelta,
  totalWords,
  todayReviewed,
  weeklyCounts,
  consecutiveWrong,
  streak,
  autoQuiz = false,
}: Props) {
  const [index, setIndex] = useState(0);
  const [statuses, setStatuses] = useState<Record<string, Status>>(() =>
    Object.fromEntries(words.map((w) => [w.id, w.status])),
  );
  const [starred, setStarred] = useState<Record<string, boolean>>({});
  const [pending, startTransition] = useTransition();
  const inFlight = useRef(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [lastInterval, setLastInterval] = useState<number | null>(null);
  const [quiz, setQuiz] = useState<ReturnType<typeof buildQuiz> | null>(() => (autoQuiz ? buildQuiz(words) : null));
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const current = words[index] ?? words[0];
  const learnedCount = Object.values(statuses).filter((s) => s !== "new").length;
  const reviewCount = Object.values(statuses).filter((s) => s === "review").length;
  const wrongCount = words.filter((w) => (statuses[w.id] ?? "new") === "new").length;

  const currentWeak = useMemo(() => weak.map((w) => words.find((x) => x.lemma === w.lemma)).filter(Boolean) as VocabWord[], [weak, words]);

  if (!current) {
    return <div className="card p-8 text-sm text-muted">词库还没有内容，请先运行种子脚本。</div>;
  }

  function handleReview(quality: 0 | 3 | 5) {
    const word = words[index];
    if (!word || pending || inFlight.current) return;
    inFlight.current = true;
    setReviewError(null);
    const before = statuses[word.id] ?? "new";
    setStatuses((prev) => ({
      ...prev,
      [word.id]: quality === 0 ? "new" : quality === 5 ? "review" : "review",
    }));
    startTransition(async () => {
      try {
        const res = await reviewWord({ wordId: word.id, quality });
        if (res.ok) {
          setLastInterval(res.interval ?? null);
          if (res.status) setStatuses((prev) => ({ ...prev, [word.id]: res.status as Status }));
        } else {
          setStatuses((prev) => ({ ...prev, [word.id]: before }));
          setReviewError(res.error ?? "保存失败，请重试");
        }
      } catch {
        setStatuses((prev) => ({ ...prev, [word.id]: before }));
        setReviewError("网络连接中断，进度已回滚，请重试");
      } finally {
        inFlight.current = false;
      }
    });
    if (index + 1 < words.length) setIndex(index + 1);
    else setIndex(0);
  }

  function startQuiz() {
    setQuiz(buildQuiz(words));
    setQuizIndex(0);
    setQuizScore(0);
    setPicked(null);
  }

  function answerQuiz(option: string) {
    if (!quiz || picked) return;
    const q = quiz[quizIndex];
    if (!q) return;
    const correct = option === q.word.meaningZh;
    setPicked(option);
    if (correct) setQuizScore((n) => n + 1);
    const quality: 0 | 5 = correct ? 5 : 0;
    setStatuses((prev) => ({ ...prev, [q.word.id]: correct ? "review" : "new" }));
    startTransition(async () => {
      try {
        const res = await reviewWord({ wordId: q.word.id, quality });
        if (!res.ok) setReviewError(res.error ?? "保存失败，请重试");
      } catch {
        setReviewError("网络连接中断，请重试");
      }
    });
    window.setTimeout(() => {
      if (quizIndex + 1 >= quiz.length) {
        setQuizIndex(quiz.length);
      } else {
        setQuizIndex((n) => n + 1);
        setPicked(null);
      }
    }, 520);
  }

  const quizQuestion = quiz?.[quizIndex];
  const quizDone = quiz != null && quizIndex >= quiz.length;

  return (
    <>
      <details className="card mb-4 p-4 xl:hidden">
        <summary className="cursor-pointer list-none text-[16px] font-medium text-ink">
          本组词表 · {learnedCount}/{words.length}
        </summary>
        <div className="mt-3 max-h-64 space-y-0.5 overflow-y-auto">
          {words.map((word, i) => (
            <button
              key={word.id}
              type="button"
              onClick={() => {
                setIndex(i);
                (document.activeElement as HTMLElement | null)?.blur();
              }}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-inner px-2 py-2 text-left",
                i === index ? "bg-accent/10" : "",
              )}
            >
              <span className={cn("h-2 w-2 shrink-0 rounded-full", STATUS_DOT[statuses[word.id] ?? "new"])} />
              <span className="min-w-0 flex-1 truncate font-serif text-[16px] text-ink">{word.lemma}</span>
              <span className="shrink-0 text-[16px] text-muted">{STATUS_TEXT[statuses[word.id] ?? "new"]}</span>
            </button>
          ))}
        </div>
      </details>
      <div className="grid gap-5 xl:grid-cols-[248px_minmax(0,1fr)_292px]">
        <aside className="order-2 hidden space-y-4 xl:order-1 xl:block">
          <section className="card overflow-hidden">
            <header className="flex items-center justify-between border-b border-line px-5 py-4">
              <span className="label-caps">WORD LIST / 本组词表</span>
              <span className="num text-[16px] text-muted">{learnedCount}/{words.length}</span>
            </header>
            <div className="max-h-[508px] overflow-y-auto py-1">
              {words.map((word, i) => {
                const status = statuses[word.id] ?? "new";
                return (
                  <button
                    key={word.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    className={cn(
                      "flex w-full items-center gap-2.5 px-5 py-2.5 text-left transition",
                      i === index ? "bg-accent/10" : "hover:bg-white/40",
                    )}
                  >
                    <span className={cn("h-2 w-2 shrink-0 rounded-full", STATUS_DOT[status])} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-serif text-[16px] text-ink">{word.lemma}</span>
                      <span className="block truncate text-[16px] text-muted">
                        {word.pos} {word.meaningZh}
                      </span>
                    </span>
                    <span className="shrink-0 text-[16px] text-muted">{STATUS_TEXT[status]}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="label-caps">TODAY / 今日进度</span>
              <span className="num text-[16px] text-muted">{learnedCount}/{words.length}</span>
            </div>
            <Progress value={(learnedCount / words.length) * 100} className="mt-3" />
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="num text-[18px] text-ink">{words.length - learnedCount}</p>
                <p className="text-[16px] text-muted">新词</p>
              </div>
              <div>
                <p className="num text-[18px] text-sage">{reviewCount}</p>
                <p className="text-[16px] text-muted">复习</p>
              </div>
              <div>
                <p className="num text-[18px] text-danger">{wrongCount}</p>
                <p className="text-[16px] text-muted">待巩固</p>
              </div>
            </div>
          </section>
        </aside>

        <section className="card relative order-1 px-5 py-6 xl:order-2 xl:min-h-[660px] xl:px-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-pill border border-line bg-white/50 px-2.5 py-1 text-[16px] text-ink-soft">{bookLabel}</span>
            <span className="rounded-pill border border-line px-2.5 py-1 text-[16px] text-muted">频次 {current.frequency.toLocaleString("en-US")}</span>
            <span className="ml-auto inline-flex items-center gap-3 text-muted">
              <button type="button" aria-label="收藏" onClick={() => setStarred((p) => ({ ...p, [current.id]: !p[current.id] }))}>
                <Star className={cn("h-4 w-4", starred[current.id] ? "fill-accent text-accent" : "")} />
              </button>
              <MoreHorizontal className="h-4 w-4" />
            </span>
          </div>

          <h2 className="mt-7 font-serif text-[58px] font-medium leading-none tracking-[-0.02em] text-ink">{current.lemma}</h2>
          <div className="mt-3 flex items-center gap-3 text-[16px] text-muted">
            <span className="font-label">{current.ipa}</span>
            <span>{current.pos}</span>
            <button
              type="button"
              aria-label="朗读单词"
              onClick={() => speak(current.lemma)}
              className="grid h-7 w-7 place-items-center rounded-full border border-line text-ink-soft transition hover:bg-white/60"
            >
              <Volume2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-7 border-t border-line pt-6">
            <h3 className="font-serif text-[25px] leading-snug text-ink">{current.meaningZh}</h3>
            <p className="mt-2 text-[16px] leading-5 text-muted">{current.meaningEn}</p>

            <div className="mt-5 rounded-inner border border-line bg-white/40 px-5 py-4">
              <p className="label-caps text-[16px]">IN CONTEXT / 例句</p>
              <p className="mt-2 font-serif text-[16px] leading-7 text-ink">{highlight(current.exampleEn, current.lemma)}</p>
              <p className="mt-2 text-[16px] leading-5 text-muted">{current.exampleZh}</p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="label-caps text-[16px]">搭配</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {current.collocations.slice(0, 4).map((c) => (
                    <span key={c} className="rounded-pill bg-white/50 px-2 py-1 text-[16px] text-ink-soft">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="label-caps text-[16px]">派生</p>
                <p className="mt-2 text-[16px] leading-5 text-ink-soft">{current.derivatives.slice(0, 4).join(" · ")}</p>
              </div>
            </div>

            {current.chinglishTip ? (
              <p className="mt-4 rounded-inner bg-[rgba(196,85,62,0.06)] px-4 py-2.5 text-[16px] leading-5 text-[#8a4a3a]">
                中式英语提醒：{current.chinglishTip}
              </p>
            ) : null}
            {reviewError ? (
              <p role="alert" className="mt-3 rounded-inner border border-danger/20 bg-danger/5 px-3 py-2 text-[14px] text-danger">
                {reviewError}
              </p>
            ) : null}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 xl:absolute xl:inset-x-7 xl:bottom-6 xl:mt-0">
            <Button type="button" variant="outline" disabled={pending} aria-busy={pending} onClick={() => handleReview(0)} className="h-11 gap-2">
              <X className="h-4 w-4" /> 不认识
            </Button>
            <Button type="button" variant="outline" disabled={pending} aria-busy={pending} onClick={() => handleReview(3)} className="h-11 gap-2">
              <HelpCircle className="h-4 w-4" /> 模糊
            </Button>
            <Button type="button" disabled={pending} aria-busy={pending} onClick={() => handleReview(5)} className="h-11 gap-2 bg-accent text-white hover:bg-accent-deep">
              <Check className="h-4 w-4" /> 认识
            </Button>
          </div>
          <div className="absolute bottom-1 left-7 right-7 flex items-center justify-between text-[16px] text-muted">
            <span>{lastInterval ? `已排到 ${lastInterval} 天后复习` : "选择后自动进入下一个词"}</span>
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3 w-3 text-accent" /> 连续 {streak} 天
            </span>
          </div>
        </section>

        <aside className="order-3 space-y-4">
          <section className="card px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="label-caps">RETENTION / 记忆保持</span>
              <span className="text-[16px] text-sage">
                {retentionDelta === null ? "—" : `${retentionDelta >= 0 ? "+" : ""}${retentionDelta}%`}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-4">
              <ScoreRing value={retention} size={86} stroke={8} sub="SCORE" />
              <div className="text-[16px] leading-5 text-muted">
                <p className="text-ink-soft">今天该复习 {dueCount} 个，</p>
                <p>{consecutiveWrong > 0 ? `其中 ${consecutiveWrong} 个已连续错 2 次。` : "暂无连续错词。"}</p>
                <p className="mt-1 text-sage">间隔 1 / 3 / 7 天</p>
              </div>
            </div>
            <div className="mt-3 flex h-8 items-end gap-1">
              {weeklyCounts.map((count, i) => (
                <span
                  key={i}
                  className={cn("w-1 rounded-full", count > 0 ? "bg-sage/70" : "bg-ink/10")}
                  style={{ height: `${Math.max(3, Math.min(30, count * 4))}px` }}
                  title={`${count} 个`}
                />
              ))}
            </div>
            <Button type="button" variant="outline" className="mt-3 h-8 w-full text-[16px]" onClick={startQuiz}>
              开始当堂小测 · {Math.min(10, words.length)} 题
            </Button>
          </section>

          <section className="card px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="label-caps">WEAK / 易错词</span>
              <span className="text-[16px] text-muted">按错次排序</span>
            </div>
            <div className="mt-2 divide-y divide-line">
              {weak.length === 0 ? (
                <p className="py-4 text-[16px] leading-5 text-muted">还没有易错词。复习时选择「不认识」或「模糊」，这里会出现需要专项巩固的词。</p>
              ) : (
                weak.map((w) => (
                  <div key={w.lemma} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-serif text-[16px] text-ink">{w.lemma}</p>
                      <p className="text-[16px] text-muted">错了 {w.lapses} 次</p>
                    </div>
                    <span className="num text-[16px] text-danger">×{w.lapses}</span>
                  </div>
                ))
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              className="mt-2 h-8 w-full text-[16px]"
              disabled={weak.length === 0}
              onClick={() => {
                const first = currentWeak[0];
                if (first) setIndex(words.findIndex((w) => w.id === first.id));
              }}
            >
              {weak.length === 0 ? "暂无需专项练的词" : `专项练这 ${weak.length} 个`}
            </Button>
          </section>

          <section className="card px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="label-caps">WORDFORM / 词形与搭配</span>
              <span className="text-[16px] text-muted">{current.lemma.toUpperCase()}</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-[16px] leading-5 text-muted">
              <div>
                <p className="text-[16px] uppercase tracking-[0.12em] text-ink-soft">派生</p>
                {current.derivatives.slice(0, 3).map((d) => (
                  <p key={d}>{d}</p>
                ))}
              </div>
              <div>
                <p className="text-[16px] uppercase tracking-[0.12em] text-ink-soft">搭配</p>
                {current.collocations.slice(0, 3).map((c) => (
                  <p key={c}>{c}</p>
                ))}
              </div>
            </div>
            <p className="mt-3 border-t border-line pt-2 text-[16px] text-muted">
              同根记忆：{current.mnemonic.slice(0, 42)}
            </p>
          </section>
        </aside>
      </div>

      {quiz ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[rgba(43,39,35,0.32)] p-6 backdrop-blur-sm">
          <div className="card w-full max-w-[560px] p-7">
            <div className="flex items-center justify-between">
              <span className="label-caps">QUICK CHECK / 当堂小测</span>
              <button type="button" aria-label="关闭" onClick={() => setQuiz(null)} className="text-muted hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
            {quizDone ? (
              <div className="py-10 text-center">
                <p className="num text-[52px] text-ink">{quizScore}/{quiz.length}</p>
                <p className="mt-2 font-serif text-lg text-ink">这一组记住了 {Math.round((quizScore / quiz.length) * 100)}%</p>
                <p className="mt-1 text-[16px] text-muted">错题已排到明天，稍后会再出现。</p>
                <Button className="mt-5" onClick={() => setQuiz(null)}>
                  回到词表 <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            ) : quizQuestion ? (
              <>
                <div className="mt-6 text-center">
                  <p className="text-[16px] text-muted">
                    第 {quizIndex + 1} / {quiz.length} 题
                  </p>
                  <h3 className="mt-3 font-serif text-[40px] text-ink">{quizQuestion.word.lemma}</h3>
                  <p className="mt-1 text-[16px] text-muted">{quizQuestion.word.ipa}</p>
                </div>
                <div className="mt-6 grid gap-2">
                  {quizQuestion.options.map((option) => {
                    const isCorrect = option === quizQuestion.word.meaningZh;
                    const isPicked = picked === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={Boolean(picked)}
                        onClick={() => answerQuiz(option)}
                        className={cn(
                          "rounded-inner border px-4 py-3 text-left text-[16px] transition",
                          !picked && "border-line bg-white/50 hover:border-accent/40 hover:bg-accent/5",
                          picked && isCorrect && "border-sage bg-sage/10 text-sage",
                          picked && isPicked && !isCorrect && "border-danger bg-danger/10 text-danger",
                          picked && !isPicked && !isCorrect && "border-line opacity-55",
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-4 text-center text-[16px] text-muted">答错会自动记为「不认识」，并进入明日复习。</p>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="h-20 lg:hidden" />

      {!quiz ? (
        <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-card/95 px-3 py-2.5 shadow-[0_-8px_24px_rgb(var(--shadow-rgb)/0.12)] backdrop-blur lg:hidden">
          {reviewError ? (
            <p role="alert" className="mb-2 rounded-inner bg-danger/10 px-3 py-1.5 text-[13px] text-danger">
              {reviewError}
            </p>
          ) : null}
          <div className="grid grid-cols-3 gap-2">
            <Button type="button" variant="outline" disabled={pending} aria-busy={pending} onClick={() => handleReview(0)} className="h-12 gap-1 px-2 text-[16px]">
              <X className="h-4 w-4" /> 不认识
            </Button>
            <Button type="button" variant="outline" disabled={pending} aria-busy={pending} onClick={() => handleReview(3)} className="h-12 gap-1 px-2 text-[16px]">
              <HelpCircle className="h-4 w-4" /> 模糊
            </Button>
            <Button type="button" disabled={pending} aria-busy={pending} onClick={() => handleReview(5)} className="h-12 gap-1 bg-accent px-2 text-[16px] text-white hover:bg-accent-deep">
              <Check className="h-4 w-4" /> 认识
            </Button>
          </div>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[16px] text-muted">
        <span className="inline-flex items-center gap-2">
          <BookOpen className="h-3.5 w-3.5" /> 第 {groupNo} / {groupCount} 组 · {levelLabel} · 共 {totalWords} 词 · 每组 {groupSize} 词
          <span className="ml-2 text-muted">今日已学 {todayReviewed}</span>
        </span>
      </div>
    </>
  );
}
