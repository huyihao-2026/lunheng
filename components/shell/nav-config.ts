import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BookOpen,
  Compass,
  Languages,
  MonitorPlay,
  SlidersHorizontal,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  desc: string;
};

export const primaryNav: NavItem[] = [
  { href: "/practice", label: "练习", icon: Compass, desc: "今天只练 15 分钟" },
  { href: "/training", label: "训练", icon: SlidersHorizontal, desc: "概念精讲与随机话题" },
  { href: "/simulation", label: "模拟", icon: MonitorPlay, desc: "AI 面试模拟" },
  { href: "/english", label: "英语", icon: Languages, desc: "词汇与跟读纠音" },
  { href: "/knowledge", label: "知识库", icon: BookOpen, desc: "概念、笔记与复习" },
  { href: "/leaderboard", label: "排行", icon: BarChart3, desc: "严格榜与成长对比" },
];

export function navActive(pathname: string, href: string) {
  if (href === "/practice") return pathname === "/practice" || pathname === "/dashboard";
  if (href === "/training") return pathname.startsWith("/training") || pathname.startsWith("/learn");
  if (href === "/simulation") return pathname.startsWith("/simulation") || pathname.startsWith("/interview");
  return pathname === href || pathname.startsWith(`${href}/`);
}
