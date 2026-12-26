import { uniqueSlug } from "@/lib/server/slug";
import { NextRequest, NextResponse } from "next/server";
import { normalizeCourseDetails } from "@/lib/course-details";
import { requireAdmin, resolveIncludeAll } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { queryCourses } from "@/lib/server/queries";
import {
  formatCourse,
  jsonError,
  parseStringList,
  toSlug,
} from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const access = resolveIncludeAll(req);
    if (access.errorResponse) return access.errorResponse;
    const { includeAll } = access;
    const featuredOnly = sp.get("featured") === "true";
    const recommendedOnly = sp.get("recommended") === "true";
    const category = (sp.get("category") || "").trim();
    const level = (sp.get("level") || "").trim();
    const search = (sp.get("search") || "").trim();
    const rawLimit = sp.get("limit");
    const rawOffset = sp.get("offset");
    const limit = rawLimit ? Number(rawLimit) : null;
    const offset = rawOffset ? Math.max(0, Number(rawOffset) || 0) : 0;

    const data = await queryCourses({
      includeAll,
      featuredOnly,
      recommendedOnly,
      category,
      level,
      search,
      limit,
      offset,
    });
    return NextResponse.json(data);
  } catch (err) {
    console.error("Error fetching courses:", err);
    return jsonError("Failed to fetch training courses", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const {
      title,
      slug,
      category = "",
      category_icon = "💻",
      description,
      image_id = null,
      is_featured = false,
      recommended = false,
      duration = "2 Months",
      level = "All Levels",
      highlights = [],
      details,
      display_order = 0,
      is_active = true,
    } = await req.json();

    if (!title || !description) {
      return jsonError("Title and description are required", 400);
    }

    const finalSlug = await uniqueSlug(
      "courses",
      toSlug(slug || title) || `course-${Date.now()}`
    );
    const highlightsArr = parseStringList(highlights);

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      `INSERT INTO courses
       (slug, title, category, category_icon, description, image_id, is_featured, recommended, duration, level, highlights, details, display_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        finalSlug,
        String(title).trim(),
        String(category || "").trim(),
        String(category_icon).trim() || "💻",
        String(description).trim(),
        image_id ? Number(image_id) : null,
        is_featured ? 1 : 0,
        recommended ? 1 : 0,
        String(duration).trim(),
        level,
        JSON.stringify(highlightsArr),
        JSON.stringify(normalizeCourseDetails(details)),
        Number(display_order),
        is_active ? 1 : 0,
      ]
    );

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM courses WHERE id = ?",
      [result.insertId]
    );
    return NextResponse.json(
      { course: formatCourse(rows[0]) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error creating course:", err);
    return jsonError("Failed to create training course", 500);
  }
}
