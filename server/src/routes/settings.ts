import { Router, Request, Response } from "express";
import { DbRow, getPool } from "../db/pool";
import { requireAdmin } from "../middleware/auth";

const router = Router();

const HERO_IMAGE_KEY = "hero_image";
const DEFAULT_HERO_IMAGE = "/banner.png";

// Public: get hero banner image setting
router.get("/hero", async (_req: Request, res: Response) => {
  try {
    const db = getPool();
    const rows = await db.query<DbRow[]>(
      "SELECT image_id, setting_value FROM site_settings WHERE setting_key = ? LIMIT 1",
      [HERO_IMAGE_KEY]
    );
    const row = rows[0];
    const imageId = row?.image_id ? Number(row.image_id) : null;
    const imageUrl = imageId
      ? `/api/media/${imageId}`
      : (typeof row?.setting_value === "string" && row.setting_value) ||
        DEFAULT_HERO_IMAGE;

    res.json({
      hero_image_id: imageId,
      hero_image_url: imageUrl,
    });
  } catch (err) {
    console.error("Error fetching hero settings:", err);
    res.status(500).json({ error: "Failed to fetch hero settings" });
  }
});

// Admin: update hero banner image setting
router.put("/hero", requireAdmin, async (req: Request, res: Response) => {
  try {
    const { image_id = null } = req.body as { image_id?: number | null };
    const normalizedId = image_id ? Number(image_id) : null;

    const db = getPool();
    await db.query(
      `INSERT INTO site_settings (setting_key, setting_value, image_id)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), image_id = VALUES(image_id)`,
      [HERO_IMAGE_KEY, DEFAULT_HERO_IMAGE, normalizedId]
    );

    res.json({
      hero_image_id: normalizedId,
      hero_image_url: normalizedId
        ? `/api/media/${normalizedId}`
        : DEFAULT_HERO_IMAGE,
    });
  } catch (err) {
    console.error("Error updating hero settings:", err);
    res.status(500).json({ error: "Failed to update hero settings" });
  }
});

export default router;
