import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { jsonError } from "@/lib/server/utils";
import { parseBody } from "@/lib/server/parse-body";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { contactFormSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const MINUTE = 60_000;

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const db = getPool();
    const rows = await db.query<DbRow[]>(
      "SELECT * FROM contact_messages ORDER BY created_at DESC"
    );
    return NextResponse.json({ messages: rows });
  } catch (err) {
    console.error("Error fetching messages:", err);
    return jsonError("Failed to fetch contact messages", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await parseBody(req, contactFormSchema);
    if (body.errorResponse) return body.errorResponse;
    const { name, email, subject, message } = body.data;

    const limited = rateLimit(
      { key: `contact:${clientIp(req)}`, limit: 5, windowMs: 10 * MINUTE },
      { key: "contact:all", limit: 100, windowMs: 60 * MINUTE }
    );
    if (limited) return limited;

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [name, email, subject, message]
    );

    return NextResponse.json(
      {
        id: Number(result.insertId),
        message: "Contact message sent successfully",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error submitting contact message:", err);
    return jsonError("Failed to send contact message", 500);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const db = getPool();
    await db.query("DELETE FROM contact_messages");
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting all messages:", err);
    return jsonError("Failed to delete messages", 500);
  }
}
