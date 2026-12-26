import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { jsonError } from "@/lib/server/utils";
import { parseBody } from "@/lib/server/parse-body";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { courseInquirySchema } from "@/lib/validation";
import * as yup from "yup";

export const dynamic = "force-dynamic";

const MINUTE = 60_000;

const inquiryBodySchema = courseInquirySchema.shape({
  request_type: yup
    .string()
    .oneOf(["inquiry", "enrollment"], "Invalid request type")
    .default("inquiry"),
  course_id: yup
    .number()
    .typeError("Invalid course")
    .integer("Invalid course")
    .positive("Invalid course")
    .nullable(),
  course_title: yup
    .string()
    .trim()
    .required("Course title is required")
    .max(200, "Course title must be 200 characters or fewer"),
  notes: yup
    .string()
    .trim()
    .max(2000, "Notes must be 2000 characters or fewer"),
});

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
    const body = await parseBody(req, inquiryBodySchema);
    if (body.errorResponse) return body.errorResponse;
    const { course_id, course_title, name, email, phone, notes, request_type } =
      body.data;

    const limited = rateLimit(
      { key: `inquiry:${clientIp(req)}`, limit: 5, windowMs: 10 * MINUTE },
      { key: "inquiry:all", limit: 100, windowMs: 60 * MINUTE }
    );
    if (limited) return limited;

    const db = getPool();
    // The subquery stores NULL for a course that no longer exists.
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO course_inquiries (course_id, course_title, name, email, phone, notes, request_type) VALUES ((SELECT id FROM courses WHERE id = ?), ?, ?, ?, ?, ?, ?)",
      [course_id ?? null, course_title, name, email, phone, notes ?? "", request_type]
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
