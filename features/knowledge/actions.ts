"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { chunkText } from "@/lib/rag/chunk";
import { mockEmbedding, MOCK_EMBED_DIM } from "@/lib/rag/embedding";

const importSchema = z.object({
  title: z.string().trim().min(2, "标题至少 2 个字").max(80, "标题太长了"),
  body: z.string().trim().min(50, "正文至少 50 个字，才能切出可检索的块").max(40_000, "正文最多 4 万字"),
  conceptId: z.string().optional(),
});

export async function importNoteAction(formData: FormData) {
  const user = await requireUser();
  const parsed = importSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    conceptId: formData.get("conceptId") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "资料格式不正确" };
  }
  const { title, body, conceptId } = parsed.data;
  const chunks = chunkText(body, { heading: title, min: 300, max: 500, overlap: 70 });
  if (!chunks.length) return { error: "没有可切分的正文。" };

  const note = await prisma.note.create({
    data: {
      userId: user.id,
      conceptId: conceptId || null,
      title,
      summary: body.replace(/\s+/g, " ").slice(0, 120),
      contentMd: body,
      tagsJson: JSON.stringify(["资料导入", "RAG"]),
      mastery: 0,
      sourceMode: "import",
      chunks: {
        create: chunks.map((chunk) => ({
          heading: chunk.heading,
          content: chunk.content,
          embeddingJson: JSON.stringify(mockEmbedding(chunk.content, MOCK_EMBED_DIM)),
          dim: MOCK_EMBED_DIM,
          tokenCount: chunk.content.length,
          order: chunk.order,
        })),
      },
    },
  });

  revalidatePath("/knowledge");
  redirect(`/knowledge/notes/${note.id}`);
}

const conceptSchema = z.object({
  title: z.string().trim().min(2, "概念名至少 2 个字").max(40),
  titleEn: z.string().trim().max(80).optional(),
  domain: z.string().trim().min(1),
  oneLiner: z.string().trim().min(10, "一句话解释至少 10 个字").max(180),
  definition: z.string().trim().min(20, "定义至少 20 个字").max(2000),
  why: z.string().trim().max(2000).optional(),
});

export async function createConceptAction(formData: FormData) {
  const user = await requireUser();
  const parsed = conceptSchema.safeParse({
    title: formData.get("title"),
    titleEn: formData.get("titleEn"),
    domain: formData.get("domain"),
    oneLiner: formData.get("oneLiner"),
    definition: formData.get("definition"),
    why: formData.get("why"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "表单不完整" };
  const { title, titleEn, domain, oneLiner, definition, why } = parsed.data;
  const slug = `custom-${Date.now().toString(36)}`;
  const concept = await prisma.concept.create({
    data: {
      slug,
      title,
      titleEn: titleEn || title,
      domain,
      domainsJson: JSON.stringify([domain]),
      difficulty: "入门",
      depth: "brief",
      oneLiner,
      contentJson: JSON.stringify({
        minutes: 8,
        definition,
        why: why || "这是你自己添加的概念，先用自己的话讲一遍，再补来源。",
        sections: [{ heading: "我的理解", body: [definition] }],
        example: "",
        counter: "",
        misconception: "",
        sentence: oneLiner,
        oneExample: "",
        oneCounter: "",
        prompts: [`用自己的话解释「${title}」`, "举一个生活里的例子", "它有什么代价或边界？"],
        related: [],
      }),
      sourcesJson: JSON.stringify([{ title: "用户自建概念", note: `由 ${user.name} 创建，未经编校` }]),
      tagsJson: JSON.stringify(["自建", "未编校"]),
      reviewed: false,
      order: 900,
    },
  });
  revalidatePath("/knowledge");
  redirect(`/knowledge/${concept.slug}`);
}
