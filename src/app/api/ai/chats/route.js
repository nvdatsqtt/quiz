import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import {
  ALLOWED_AI_CHAT_SCOPES,
  makeAiChatKey,
  normalizeAiChatUsername,
  sanitizeAiChatMessages,
} from "@/lib/aiChatStorage";

export const dynamic = "force-dynamic";

/**
 * API GET /api/ai/chats?username=&scope=&contextKey=
 * Trả lịch sử hội thoại AI của một tài khoản theo câu hỏi/chuyên đề cụ thể,
 * hoặc danh sách tối đa 50 thread gần nhất nếu không truyền `contextKey`.
 */
export async function GET(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const username = normalizeAiChatUsername(searchParams.get("username"));
    const scope = String(searchParams.get("scope") || "").trim().toLowerCase();
    const contextKey = String(searchParams.get("contextKey") || "").trim();

    if (!username || !ALLOWED_AI_CHAT_SCOPES.has(scope)) {
      return NextResponse.json(
        { error: "Thiếu username hợp lệ hoặc scope không hợp lệ (quiz | theory | coach)." },
        { status: 400 }
      );
    }

    if (contextKey) {
      const chatKey = makeAiChatKey(username, scope, contextKey);
      const res = await client.execute({
        sql: `SELECT messages_json, updated_at FROM user_ai_chats WHERE chat_key = ? LIMIT 1;`,
        args: [chatKey],
      });
      if (res.rows.length === 0) {
        return NextResponse.json({ messages: [], updatedAt: "" });
      }
      let parsed = [];
      try {
        parsed = JSON.parse(String(res.rows[0].messages_json || "[]"));
      } catch {
        parsed = [];
      }
      return NextResponse.json({
        messages: sanitizeAiChatMessages(parsed),
        updatedAt: String(res.rows[0].updated_at || ""),
      });
    }

    const res = await client.execute({
      sql: `SELECT context_key, subject, messages_json, updated_at
            FROM user_ai_chats
            WHERE lower(username) = ? AND scope = ?
            ORDER BY updated_at DESC
            LIMIT 50;`,
      args: [username.toLowerCase(), scope],
    });

    const items = res.rows.map((row) => {
      let messages = [];
      try {
        messages = sanitizeAiChatMessages(JSON.parse(String(row.messages_json || "[]")));
      } catch {
        messages = [];
      }
      return {
        contextKey: String(row.context_key || ""),
        subject: String(row.subject || ""),
        messageCount: messages.length,
        updatedAt: String(row.updated_at || ""),
      };
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("[API GET /api/ai/chats Error]:", error?.message || error);
    return NextResponse.json(
      { error: "Không thể tải lịch sử chat AI." },
      { status: 500 }
    );
  }
}

/**
 * API PUT /api/ai/chats
 * Lưu hoặc cập nhật lịch sử chat AI của tài khoản hiện tại.
 * Nếu danh sách tin nhắn sau khi làm sạch rỗng thì tự xóa bản ghi để giữ DB gọn nhẹ.
 */
export async function PUT(request) {
  try {
    await initDb();
    const body = await request.json();
    const username = normalizeAiChatUsername(body?.username);
    const scope = String(body?.scope || "").trim().toLowerCase();
    const subject = String(body?.subject || "").trim().slice(0, 120);
    const contextKey = String(body?.contextKey || "").trim();

    if (!username || !ALLOWED_AI_CHAT_SCOPES.has(scope) || !contextKey) {
      return NextResponse.json(
        { error: "Thiếu username, scope hoặc contextKey hợp lệ." },
        { status: 400 }
      );
    }

    const chatKey = makeAiChatKey(username, scope, contextKey);
    const cleanedMessages = sanitizeAiChatMessages(body?.messages);

    if (cleanedMessages.length === 0) {
      await client.execute({
        sql: `DELETE FROM user_ai_chats WHERE chat_key = ?;`,
        args: [chatKey],
      });
      return NextResponse.json({ ok: true, count: 0, updatedAt: "" });
    }

    const updatedAt = new Date().toISOString();
    await client.execute({
      sql: `INSERT INTO user_ai_chats (chat_key, username, scope, subject, context_key, messages_json, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(chat_key) DO UPDATE SET
              subject = excluded.subject,
              messages_json = excluded.messages_json,
              updated_at = excluded.updated_at;`,
      args: [
        chatKey,
        username,
        scope,
        subject,
        contextKey,
        JSON.stringify(cleanedMessages),
        updatedAt,
      ],
    });

    return NextResponse.json({
      ok: true,
      count: cleanedMessages.length,
      updatedAt,
    });
  } catch (error) {
    console.error("[API PUT /api/ai/chats Error]:", error?.message || error);
    return NextResponse.json(
      { error: "Không thể lưu lịch sử chat AI." },
      { status: 500 }
    );
  }
}

/**
 * API DELETE /api/ai/chats?username=&scope=&contextKey=&all=
 * Xóa một luồng hội thoại cụ thể hoặc toàn bộ lịch sử chat của `(username, scope)` khi `all=1`.
 */
export async function DELETE(request) {
  try {
    await initDb();
    const { searchParams } = new URL(request.url);
    const username = normalizeAiChatUsername(searchParams.get("username"));
    const scope = String(searchParams.get("scope") || "").trim().toLowerCase();
    const contextKey = String(searchParams.get("contextKey") || "").trim();
    const deleteAll = searchParams.get("all") === "1";

    if (!username || !ALLOWED_AI_CHAT_SCOPES.has(scope)) {
      return NextResponse.json(
        { error: "Thiếu username hợp lệ hoặc scope không hợp lệ (quiz | theory | coach)." },
        { status: 400 }
      );
    }

    if (deleteAll) {
      await client.execute({
        sql: `DELETE FROM user_ai_chats WHERE lower(username) = ? AND scope = ?;`,
        args: [username.toLowerCase(), scope],
      });
      return NextResponse.json({ ok: true, deletedAll: true });
    }

    if (!contextKey) {
      return NextResponse.json(
        { error: "Thiếu contextKey để xóa cuộc trò chuyện." },
        { status: 400 }
      );
    }

    const chatKey = makeAiChatKey(username, scope, contextKey);
    await client.execute({
      sql: `DELETE FROM user_ai_chats WHERE chat_key = ?;`,
      args: [chatKey],
    });
    return NextResponse.json({ ok: true, deletedAll: false });
  } catch (error) {
    console.error("[API DELETE /api/ai/chats Error]:", error?.message || error);
    return NextResponse.json(
      { error: "Không thể xóa lịch sử chat AI." },
      { status: 500 }
    );
  }
}
