"use client";

import { useState } from "react";
import { FileText, Upload } from "lucide-react";
import { importNoteAction } from "./actions";

export function NoteImportForm({ concepts }: { concepts: { id: string; title: string }[] }) {
  const [body, setBody] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function readFile(file: File | undefined) {
    if (!file) return;
    if (!/\.(md|markdown|txt)$/i.test(file.name)) {
      setError("演示环境支持 .md / .txt；PDF 请先复制正文粘贴。");
      return;
    }
    if (file.size > 2_000_000) {
      setError("文件太大，请控制在 2MB 内。");
      return;
    }
    const text = await file.text();
    setBody(text);
    setFileName(file.name);
    setError("");
  }

  return (
    <form
      action={async (formData) => {
        setPending(true);
        setError("");
        const result = await importNoteAction(formData);
        if (result?.error) setError(result.error);
        setPending(false);
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-[13px] text-muted">资料标题</span>
          <input name="title" required maxLength={80} className="input-base mt-1.5" placeholder="例如：罗尔斯《正义论》笔记" />
        </label>
        <label className="block">
          <span className="text-[13px] text-muted">关联概念（可选）</span>
          <select name="conceptId" className="input-base mt-1.5">
            <option value="">不关联</option>
            {concepts.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="text-[13px] text-muted">正文（300–500 字一块，自动保留 70 字重叠）</span>
        <textarea
          name="body"
          required
          minLength={50}
          maxLength={40000}
          rows={14}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="input-base mt-1.5 min-h-[280px] resize-y py-3 font-sans text-[15px] leading-6"
          placeholder="把论文笔记、课程笔记或文章正文粘贴到这里……"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <label className="btn-secondary h-10 cursor-pointer px-4 text-[13.5px]">
          <Upload className="h-3.5 w-3.5" />
          {fileName || "选择 .md / .txt 文件"}
          <input
            type="file"
            accept=".md,.markdown,.txt,text/plain,text/markdown"
            className="hidden"
            onChange={(e) => void readFile(e.target.files?.[0])}
          />
        </label>
        <span className="flex items-center gap-1 text-[13px] text-muted-2">
          <FileText className="h-3 w-3" /> PDF 请复制正文；不会上传到第三方
        </span>
        <button type="submit" disabled={pending} className="btn-primary ml-auto h-10 px-5 text-[13.5px]">
          {pending ? "正在切块…" : "导入并建立索引"}
        </button>
      </div>
      {error ? <p className="text-[13px] text-danger">{error}</p> : null}
    </form>
  );
}
