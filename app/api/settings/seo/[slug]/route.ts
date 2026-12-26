import { NextRequest, NextResponse } from "next/server";
import { isPageSlug } from "@/lib/pages";
import { normalizeSeo } from "@/lib/seo";
import { requireAdmin } from "@/lib/server/auth";
import { getPool } from "@/lib/server/db/pool";
import { queryPageSeo } from "@/lib/server/queries";
import { jsonError } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ slug: string }> };

export async function GET(_req: NextRequest, context: Context) {
  const { slug } = await context.params;
  if (!isPageSlug(slug)) return jsonError("Unknown page", 404);

  try {
    return NextResponse.json({ seo: await queryPageSeo(slug) });
  } catch (err) {
    console.error("Error fetching SEO settings:", err);
    return jsonError("Failed to fetch SEO settings", 500);
  }
}

export async function PUT(req: NextRequest, context: Context) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;
  const { slug } = await context.params;
  if (!isPageSlug(slug)) return jsonError("Unknown page", 404);

  try {
    const body = await req.json();
    if (!body?.seo || typeof body.seo !== "object") {
      return jsonError("SEO content is required", 400);
    }
    await getPool().query(
      `INSERT INTO site_settings (setting_key, content) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE content = VALUES(content)`,
      [`${slug}_seo`, JSON.stringify(normalizeSeo(body.seo))]
    );
    return NextResponse.json({ seo: await queryPageSeo(slug) });
  } catch (err) {
    console.error("Error saving SEO settings:", err);
    return jsonError("Failed to save SEO settings", 500);
  }
}
