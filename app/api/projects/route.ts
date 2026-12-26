import { uniqueSlug } from "@/lib/server/slug";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, resolveIncludeAll } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { queryProjects } from "@/lib/server/queries";
import {
  formatProject,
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
    const category = (sp.get("category") || "").trim();
    const rawLimit = sp.get("limit");
    const rawOffset = sp.get("offset");
    const limit = rawLimit ? Number(rawLimit) : null;
    const offset = rawOffset ? Math.max(0, Number(rawOffset) || 0) : 0;

    const data = await queryProjects({
      includeAll,
      featuredOnly,
      category,
      limit,
      offset,
    });
    return NextResponse.json(data);
  } catch (err) {
    console.error("Error fetching projects:", err);
    return jsonError("Failed to fetch projects", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const {
      title,
      slug,
      category,
      description,
      technologies = [],
      image_id = null,
      project_url = null,
      is_featured = false,
      display_order = 0,
      is_active = true,
    } = await req.json();

    if (!title || !category || !description) {
      return jsonError("Title, category, and description are required", 400);
    }

    const finalSlug = await uniqueSlug(
      "projects",
      toSlug(slug || title) || `project-${Date.now()}`
    );
    const techArray = parseStringList(technologies);

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      `INSERT INTO projects
       (title, slug, category, description, technologies, image_id, project_url, is_featured, display_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(title).trim(),
        finalSlug,
        String(category).trim(),
        String(description).trim(),
        JSON.stringify(techArray),
        image_id ? Number(image_id) : null,
        project_url ? String(project_url).trim() : null,
        is_featured ? 1 : 0,
        Number(display_order),
        is_active ? 1 : 0,
      ]
    );

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM projects WHERE id = ?",
      [result.insertId]
    );
    return NextResponse.json(
      { project: formatProject(rows[0]) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error creating project:", err);
    return jsonError("Failed to create project", 500);
  }
}
