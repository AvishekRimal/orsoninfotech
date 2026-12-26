import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { getPool } from "@/lib/server/db/pool";
import { queryHeroSetting } from "@/lib/server/queries";
import { jsonError } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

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
    const body = (await req.json()) as {
      image_id?: number | null;
      dark_image_id?: number | null;
    };

    // Only the images named in the request change; null removes one.
    const changes = [
      ["hero_image", body.image_id],
      ["hero_image_dark", body.dark_image_id],
    ] as const;

    const db = getPool();
    for (const [key, imageId] of changes) {
      if (imageId === undefined) continue;
      await db.query(
        `INSERT INTO site_settings (setting_key, setting_value, image_id)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), image_id = VALUES(image_id)`,
        [key, null, imageId ? Number(imageId) : null]
      );
    }

    return NextResponse.json(await queryHeroSetting());
  } catch (err) {
    console.error("Error updating hero settings:", err);
    return jsonError("Failed to update hero settings", 500);
  }
}
