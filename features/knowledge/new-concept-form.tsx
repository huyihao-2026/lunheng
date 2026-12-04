"use client";

import { useState, useTransition } from "react";
import { createConceptAction } from "./actions";

const DOMAINS = ["政治哲学", "逻辑与论证", "经济学", "心理学", "英语表达", "语言学", "社会学"];

export function NewConceptForm() {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setError("");
        startTransition(async () => {
          const res = await createConceptAction(fd);
          if (res?.error) setError(res.error);
        });
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-[11px] text-muted">概念名</span>
          <input name="title" required maxLength={40} className="input-base mt-1.5" placeholder="例如：奥卡姆剃刀" />
        </label>
        <label className="block">
          <span className="text-[11px] text-muted">英文名（可选）</span>
          <input name="titleEn" maxLength={80} className="input-base mt-1.5" placeholder="Occam's Razor" />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-[11px] text-muted">分类</span>
          <select name="domain" className="input-base mt-1.5" defaultValue="政治哲学">
            {DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-[11px] text-muted">一句话解释</span>
          <input name="oneLiner" required minLength={10} maxLength={180} className="input-base mt-1.5" placeholder="若无必要，勿增实体。" />
        </label>
      </div>
      <label className="block">
        <span className="text-[11px] text-muted">定义（至少 20 字）</span>
        <textarea name="definition" required minLength={20} maxLength={2000} rows={4} className="input-base mt-1.5 resize-y py-3" placeholder="用你自己的话解释这个概念，不要贴百科。" />
      </label>
      <label className="block">
        <span className="text-[11px] text-muted">为什么重要（可选）</span>
        <textarea name="why" maxLength={2000} rows={3} className="input-base mt-1.5 resize-y py-3" placeholder="它解决什么问题？在什么场景下有用？" />
      </label>
      <div className="flex items-center justify-between gap-3">
        {error ? <p className="text-[11.5px] text-danger">{error}</p> : <p className="text-[10px] text-muted-2">自建概念会标注「未编校」，不会混入 128 个官方概念。</p>}
        <button type="submit" disabled={pending} className="btn-primary ml-auto h-10 px-5 text-[12px]">
          {pending ? "正在创建…" : "创建概念"}
        </button>
      </div>
    </form>
  );
}
