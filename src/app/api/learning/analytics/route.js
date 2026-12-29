import { NextResponse } from "next/server";
import { loadUserLearningReport } from "@/lib/learningAnalyticsServer";

export const dynamic = "force-dynamic";

/**
 * API GET /api/learning/analytics?username=&subject=
 * Tự động backfill `quiz_history` cũ (nếu còn thiếu) và trả về báo cáo phân tích 5 nhóm nắm kiến thức
 * kèm thống kê các chủ đề/câu hỏi học viên hay hỏi AI Gia sư.
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = String(searchParams.get("username") || "").trim();
    const subject = String(searchParams.get("subject") || "all").trim() || "all";

    if (!username) {
      return NextResponse.json(
        { error: "Thiếu tham số bắt buộc username." },
        { status: 400 }
      );
    }

    const data = await loadUserLearningReport({ username, subject });
    return NextResponse.json(data);
  } catch (error) {
    console.error("[API GET /api/learning/analytics Error]:", error?.message || error);
    return NextResponse.json(
      { error: "Không thể tổng hợp báo cáo năng lực học tập." },
      { status: 500 }
    );
  }
}
