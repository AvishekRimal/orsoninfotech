import { NextRequest, NextResponse } from "next/server";
import { normalizeCourseDetails } from "@/lib/course-details";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, getPool } from "@/lib/server/db/pool";
import { formatCourse, jsonError, parsePositiveIntId } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

async function findCourse(id: number) {
  const rows = await getPool().query<DbRow[]>(
    "SELECT * FROM courses WHERE id = ?",
    [id]
  );
  return rows[0] ? formatCourse(rows[0]) : null;
}

/** Page content of one course, including hidden ones. Admin only. */
export async function GET(req: NextRequest, context: Context) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;
  const id = parsePositiveIntId((await context.params).id);
  if (!id) return jsonError("Invalid course ID", 400);

  try {
    const course = await findCourse(id);
    if (!course) return jsonError("Course not found", 404);
    return NextResponse.json({ course });
  } catch (err) {
    console.error("Error fetching course content:", err);
    return jsonError("Failed to fetch course content", 500);
  }
}

export async function PUT(req: NextRequest, context: Context) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;
  const id = parsePositiveIntId((await context.params).id);
  if (!id) return jsonError("Invalid course ID", 400);

  try {
    const body = await req.json();
    if (!body?.details || typeof body.details !== "object") {
      return jsonError("Course content is required", 400);
    }
    await getPool().query("UPDATE courses SET details = ? WHERE id = ?", [
      JSON.stringify(normalizeCourseDetails(body.details)),
      id,
    ]);
    const course = await findCourse(id);
    if (!course) return jsonError("Course not found", 404);
    return NextResponse.json({ course });
  } catch (err) {
    console.error("Error saving course content:", err);
    return jsonError("Failed to save course content", 500);
  }
}
