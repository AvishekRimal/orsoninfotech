import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { getPool } from "@/lib/server/db/pool";
import { queryHeroSetting } from "@/lib/server/queries";
import { jsonError } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

const HERO_IMAGE_KEY = "hero_image";

export async function GET() {
  try {
    const hero = await queryHeroSetting();
    return NextResponse.json(hero);
  } catch (err) {
    console.error("Error fetching hero settings:", err);
    return jsonError("Failed to fetch hero settings", 500);
  }
}

export async function PUT(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { image_id = null } = (await req.json()) as {
      image_id?: number | null;
    };
    const normalizedId = image_id ? Number(image_id) : null;

    const db = getPool();
    await db.query(
      `INSERT INTO site_settings (setting_key, setting_value, image_id)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), image_id = VALUES(image_id)`,
      [HERO_IMAGE_KEY, null, normalizedId]
    );

    return NextResponse.json({
      hero_image_id: normalizedId,
      hero_image_url: normalizedId ? `/api/media/${normalizedId}` : null,
    });
  } catch (err) {
    console.error("Error updating hero settings:", err);
    return jsonError("Failed to update hero settings", 500);
  }
}
