export const DEMO_EMAIL = process.env.DEMO_USER_EMAIL ?? "demo@lunheng.app";
export const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD ?? "Lunheng2026!";
/** 演示账号昵称（V3 统一改名，避免使用真人化姓名） */
export const DEMO_NAME = "演示账号01";

export const GOAL_OPTIONS = [
  { id: "表达", label: "把话说清楚", desc: "日常汇报、课堂展示不绕圈" },
  { id: "面试", label: "面试不卡壳", desc: "被追问时稳住结构" },
  { id: "英语", label: "英语敢开口", desc: "词汇与跟读纠音" },
  { id: "思辨", label: "想得更深一层", desc: "概念、论证与反例" },
] as const;

export const DOMAINS = [
  "政治哲学",
  "逻辑与论证",
  "经济学",
  "心理学",
  "英语表达",
  "语言学",
  "社会学",
] as const;

export const SITE = {
  name: "论衡",
  latin: "LUNHENG",
  tagline: "AI 逻辑表达训练场",
  description: "读一个概念，用自己的话讲一遍，得到逐句复盘。",
};
