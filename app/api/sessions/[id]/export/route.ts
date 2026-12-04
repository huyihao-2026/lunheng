import { getReportExport } from "@/features/session/actions";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getReportExport(id);
  if (!result) {
    return new Response("没有找到这次复盘", { status: 404 });
  }
  return new Response(result.content, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${result.filename}"`,
    },
  });
}
