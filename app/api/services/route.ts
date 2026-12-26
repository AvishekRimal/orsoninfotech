import { uniqueSlug } from "@/lib/server/slug";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, resolveIncludeAll } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { queryServices } from "@/lib/server/queries";
import { formatService, jsonError, toSlug } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const access = resolveIncludeAll(req);
    if (access.errorResponse) return access.errorResponse;
    const { includeAll } = access;
    const services = await queryServices(includeAll);
    return NextResponse.json({ services });
  } catch (err) {
    console.error("Error fetching services:", err);
    return jsonError("Failed to fetch services", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const {
      title,
      slug,
      description,
      icon_name = "Code",
      link = "/projects",
      image_id = null,
      display_order = 0,
      is_active = true,
    } = await req.json();

    if (!title || !description) {
      return jsonError("Title and description are required", 400);
    }

    const finalSlug = await uniqueSlug(
      "services",
      toSlug(slug || title) || `service-${Date.now()}`
    );
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO services (title, slug, description, icon_name, link, image_id, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        String(title).trim(),
        finalSlug,
        String(description).trim(),
        String(icon_name),
        String(link),
        image_id ? Number(image_id) : null,
        Number(display_order),
        is_active ? 1 : 0,
      ]
    );

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM services WHERE id = ?",
      [result.insertId]
    );
    return NextResponse.json(
      { service: formatService(rows[0]) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error creating service:", err);
    return jsonError("Failed to create service", 500);
  }
}
