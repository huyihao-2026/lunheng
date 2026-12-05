export type ThemeId =
  | "mono"
  | "warm"
  | "cool"
  | "bamboo"
  | "mist"
  | "cinnabar"
  | "forest"
  | "mountain"
  | "blossom"
  | "clear";

export type ThemeMode = "fixed" | "auto" | "random";
export type ThemeTone = "light" | "dark";
export type ThemeKind = "plain" | "image" | "upload";

export type ThemeDefinition = {
  id: ThemeId;
  name: string;
  en: string;
  kind: ThemeKind;
  tone: ThemeTone;
  accent: string;
  swatch: [string, string];
  image?: { jpg: string; webp: string };
  note: string;
};

export const THEMES: ThemeDefinition[] = [
  {
    id: "mono",
    name: "纯白",
    en: "PURE WHITE",
    kind: "plain",
    tone: "light",
    accent: "#222222",
    swatch: ["#FFFFFF", "#111111"],
    note: "默认。纯白底、黑字，接近系统浅色外观。",
  },
  {
    id: "warm",
    name: "暖砂",
    en: "WARM SAND",
    kind: "plain",
    tone: "light",
    accent: "#B96F37",
    swatch: ["#EDE1D0", "#4A372B"],
    note: "陶土与暖砂的旧纸感。",
  },
  {
    id: "cool",
    name: "冷月",
    en: "COOL MOON",
    kind: "plain",
    tone: "light",
    accent: "#3F6268",
    swatch: ["#E1E8E7", "#273638"],
    note: "青灰月光，安静、克制。",
  },
  {
    id: "bamboo",
    name: "竹影",
    en: "BAMBOO SHADE",
    kind: "image",
    tone: "dark",
    accent: "#C8A25A",
    swatch: ["#16302B", "#C8A25A"],
    image: { jpg: "/themes/bamboo.jpg", webp: "/themes/bamboo.webp" },
    note: "深青竹影，金色微光。",
  },
  {
    id: "mist",
    name: "疏雨",
    en: "SPARSE RAIN",
    kind: "image",
    tone: "light",
    accent: "#6F8C7E",
    swatch: ["#EAF2EE", "#35574D"],
    image: { jpg: "/themes/mist.jpg", webp: "/themes/mist.webp" },
    note: "雨后白花，浅青留白。",
  },
  {
    id: "cinnabar",
    name: "朱砂",
    en: "CINNABAR",
    kind: "image",
    tone: "light",
    accent: "#A33A2B",
    swatch: ["#D9D5CC", "#2A2421"],
    image: { jpg: "/themes/cinnabar.jpg", webp: "/themes/cinnabar.webp" },
    note: "水墨灰墙，一点朱砂。",
  },
  {
    id: "forest",
    name: "空山",
    en: "EMPTY MOUNTAIN",
    kind: "image",
    tone: "dark",
    accent: "#C5A66A",
    swatch: ["#12241F", "#C5A66A"],
    image: { jpg: "/themes/forest.jpg", webp: "/themes/forest.webp" },
    note: "夜雨空山，白花微亮。",
  },
  {
    id: "mountain",
    name: "远山",
    en: "DISTANT RIDGE",
    kind: "image",
    tone: "dark",
    accent: "#C8A96A",
    swatch: ["#182A29", "#C8A96A"],
    image: { jpg: "/themes/mountain.jpg", webp: "/themes/mountain.webp" },
    note: "青绿山峦，金蝶远行。",
  },
  {
    id: "blossom",
    name: "花窗",
    en: "BLOSSOM WINDOW",
    kind: "image",
    tone: "light",
    accent: "#B76E63",
    swatch: ["#F1E5DC", "#5F453D"],
    image: { jpg: "/themes/blossom.jpg", webp: "/themes/blossom.webp" },
    note: "窗外粉樱，青瓷一盏。",
  },
  {
    id: "clear",
    name: "素玻",
    en: "CLEAR GLASS",
    kind: "upload",
    tone: "light",
    accent: "#8B8174",
    swatch: ["#E4E1DA", "#2A2723"],
    note: "百搭玻璃。可上传自己的底图。",
  },
];

export const THEME_IDS = THEMES.map((theme) => theme.id);
export const RANDOM_POOL: ThemeId[] = ["mono", "cool", "bamboo", "mist", "cinnabar", "forest", "mountain", "blossom"];
export const DARK_THEMES: ThemeId[] = ["bamboo", "forest", "mountain"];

export const THEME_COOKIE = "lh_theme";
export const MODE_COOKIE = "lh_theme_mode";
export const DEFAULT_THEME: ThemeId = "mono";
export const DEFAULT_MODE: ThemeMode = "fixed";

export function isThemeId(value: string | undefined | null): value is ThemeId {
  return Boolean(value && (THEME_IDS as string[]).includes(value));
}

export function isThemeMode(value: string | undefined | null): value is ThemeMode {
  return value === "fixed" || value === "auto" || value === "random";
}

export function themeById(id: ThemeId): ThemeDefinition {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0]!;
}

export function isDarkTheme(id: ThemeId): boolean {
  return DARK_THEMES.includes(id);
}

export function autoThemeForHour(hour: number): ThemeId {
  if (hour >= 5 && hour < 11) return "mist";
  if (hour >= 11 && hour < 17) return "mono";
  if (hour >= 17 && hour < 21) return "warm";
  return "bamboo";
}

export function pickRandomTheme(exclude?: ThemeId): ThemeId {
  const pool = RANDOM_POOL.filter((id) => id !== exclude);
  return pool[Math.floor(Math.random() * pool.length)] ?? "mono";
}
