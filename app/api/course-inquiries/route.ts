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
      "SELECT * FROM course_inquiries ORDER BY created_at DESC"
    );
    return NextResponse.json({ inquiries: rows });
  } catch (err) {
    console.error("Error listing inquiries:", err);
    return jsonError("Failed to load inquiries", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const {
      course_id = null,
      course_title,
      name,
      email,
      phone,
      notes = "",
    } = await req.json();

    if (!course_title || !name || !email || !phone) {
      return jsonError(
        "Course title, name, email, and phone are required",
        400
      );
    }

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO course_inquiries (course_id, course_title, name, email, phone, notes) VALUES (?, ?, ?, ?, ?, ?)",
      [
        course_id ? Number(course_id) : null,
        String(course_title).trim(),
        String(name).trim(),
        String(email).trim(),
        String(phone).trim(),
        String(notes || "").trim(),
      ]
    );

    return NextResponse.json(
      {
        id: Number(result.insertId),
        message: "Inquiry submitted successfully",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error submitting course inquiry:", err);
    return jsonError("Failed to submit inquiry", 500);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const db = getPool();
    await db.query("DELETE FROM course_inquiries");
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting all inquiries:", err);
    return jsonError("Failed to delete inquiries", 500);
  }
}
