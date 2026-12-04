"use client";

import { useState, useTransition } from "react";
import { BookmarkPlus, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { saveSessionToLibrary } from "./actions";
import { cn } from "@/lib/utils";

export function SaveToLibraryButton({ sessionId, alreadySaved }: { sessionId: string; alreadySaved: boolean }) {
  const [saved, setSaved] = useState(alreadySaved);
  const [pending, start] = useTransition();

  return (
    <button
      onClick={() =>
        start(async () => {
          const res = await saveSessionToLibrary(sessionId);
          if (res.ok) {
            setSaved(true);
            toast.success(res.message);
          } else {
            toast.error(res.message);
          }
        })
      }
      disabled={pending || saved}
      className={cn("btn-secondary gap-2", saved && "text-sage")}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
      {saved ? "已在知识库" : "存入知识库"}
    </button>
  );
}
