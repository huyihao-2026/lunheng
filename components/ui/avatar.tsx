import * as React from "react";
import { cn, initials } from "@/lib/utils";

const palettes = [
  "from-[#B0715A] to-[#C99477]",
  "from-[#8A7A5E] to-[#B2A17F]",
  "from-[#5E7286] to-[#8296A8]",
  "from-[#9A6B4F] to-[#C08F6B]",
  "from-[#4F7A6A] to-[#6F9482]",
];

function pick(name: string) {
  if (name === "陈屿") return palettes[4];
  let sum = 0;
  for (const ch of name) sum += ch.codePointAt(0) ?? 0;
  return palettes[sum % palettes.length] ?? palettes[0];
}

export function Avatar({
  name,
  src,
  size = 40,
  className,
  rounded = "rounded-[14px]",
}: {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
  rounded?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br font-serif font-semibold text-white shadow-soft",
        pick(name),
        rounded,
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
      aria-hidden
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
