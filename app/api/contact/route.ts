import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { jsonError } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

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
    const { name, email, subject, message } = await req.json();
    if (!name || !email || !subject || !message) {
      return jsonError("All fields are required", 400);
    }

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [
        String(name).trim(),
        String(email).trim(),
        String(subject).trim(),
        String(message).trim(),
      ]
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
