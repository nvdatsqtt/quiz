import { NextResponse } from "next/server";
import { loadCurriculumFromDb } from "@/lib/theoryServer";

export const dynamic = "force-dynamic";

/**
 * API GET /api/theory/curriculum?subject=<subject>&includeArchived=0|1&withLinkCounts=0|1
 * Tải toàn bộ cây Chương -> Chuyên đề -> Blocks lý thuyết từ Turso DB (SSOT duy nhất).
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const subject = String(searchParams.get("subject") || "").trim();
    const includeArchived = searchParams.get("includeArchived") === "1";
    const withLinkCounts = searchParams.get("withLinkCounts") === "1";

    if (!subject) {
      return NextResponse.json({ curriculum: null, source: "static", stats: { chapters: 0, topics: 0, blocks: 0, links: 0 } });
    }

    const result = await loadCurriculumFromDb(subject, { includeArchived, withLinkCounts });
    return NextResponse.json(result);
  } catch (error) {
    console.error("[API GET /api/theory/curriculum Error]:", error);
    return NextResponse.json({ error: "Không thể tải giáo trình lý thuyết từ cơ sở dữ liệu." }, { status: 500 });
  }
}
