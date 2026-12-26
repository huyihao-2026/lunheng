export type PauseInput = { start: number; end: number; duration: number };

export type EvaluationIssue = {
  severity: "high" | "medium" | "low";
  title: string;
  evidence: string;
  advice: string;
};

export type RewritePair = {
  original: string;
  improved: string;
  note: string;
};

export type EvaluationMetrics = {
  charCount: number;
  sentenceCount: number;
  durationSec: number;
  speechRate: number;
  speechRateRange: [number, number];
  pauseCount: number;
  pausePerMin: number;
  longestPauseSec: number;
  pauseWindow: string;
  pauseEstimated: boolean;
  fillerCount: number;
  fillerPerMin: number;
  topFiller: string;
  fillerBreakdown: Record<string, number>;
  repetition: { phrase: string; count: number }[];
  vocabularyDiversity: number;
  structureMarkers: string[];
  structureScore: number;
  conclusionFirst: boolean;
  hasClaim?: boolean;
  hedgingCount: number;
  avgSentenceLength: number;
};

export type EvaluationScores = {
  clarity: number;
  structure: number;
  diction: number;
  fluency: number;
  six: {
    structure: number;
    argument: number;
    diction: number;
    fluency: number;
    logic: number;
    stability: number;
  };
};

export type Evaluation = {
  version: string;
  model: string;
  overall: number;
  grade: string;
  summary: string;
  tags: string[];
  scores: EvaluationScores;
  metrics: EvaluationMetrics;
  issues: EvaluationIssue[];
  rewrite: RewritePair[];
  nextAction: string;
  nextActionWhy: string;
  highlights: string[];
  structure: string[];
  aiProvider?: "mock" | "openai" | "mock-fallback";
};

export type SubmitPayload = {
  sessionId: string;
  transcript: string;
  durationSec: number;
  pauses: PauseInput[];
  studySec: number;
  inputMode: "voice" | "text";
};
