import { Router, Request, Response } from "express";
import { DbRow, DbUpsertResult, getPool } from "../db/pool";
import { requireAdmin } from "../middleware/auth";

const router = Router();

// Public: get active hero stats ordered by display_order
router.get("/", async (req: Request, res: Response) => {
  try {
    const includeAll = req.query.all === "true";
    const db = getPool();
    const sql = includeAll
      ? "SELECT * FROM hero_stats ORDER BY display_order ASC, id ASC"
      : "SELECT * FROM hero_stats WHERE is_active = 1 ORDER BY display_order ASC, id ASC";
    const rows = await db.query<DbRow[]>(sql);
    res.json({ stats: rows });
  } catch (err) {
    console.error("Error fetching stats:", err);
    res.status(500).json({ error: "Failed to fetch hero stats" });
  }
});

// Admin: create hero stat
router.post("/", requireAdmin, async (req: Request, res: Response) => {
  try {
    const {
      label,
      value,
      suffix = "+",
      icon_name = "Rocket",
      display_order = 0,
      is_active = true,
    } = req.body;

    if (!label || value === undefined || value === null) {
      res.status(400).json({ error: "Label and value are required" });
      return;
    }

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO hero_stats (label, value, suffix, icon_name, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?)",
      [
        String(label).trim(),
        Number(value),
        String(suffix),
        String(icon_name),
        Number(display_order),
        is_active ? 1 : 0,
      ]
    );

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM hero_stats WHERE id = ?",
      [result.insertId]
    );
    res.status(201).json({ stat: rows[0] });
  } catch (err) {
    console.error("Error creating stat:", err);
    res.status(500).json({ error: "Failed to create hero stat" });
  }
});

// Admin: update hero stat
router.put("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const {
      label,
      value,
      suffix = "+",
      icon_name = "Rocket",
      display_order = 0,
      is_active = true,
    } = req.body;

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "UPDATE hero_stats SET label = ?, value = ?, suffix = ?, icon_name = ?, display_order = ?, is_active = ? WHERE id = ?",
      [
        String(label).trim(),
        Number(value),
        String(suffix),
        String(icon_name),
        Number(display_order),
        is_active ? 1 : 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Stat not found" });
      return;
    }

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM hero_stats WHERE id = ?",
      [id]
    );
    res.json({ stat: rows[0] });
  } catch (err) {
    console.error("Error updating stat:", err);
    res.status(500).json({ error: "Failed to update hero stat" });
  }
});

// Admin: delete hero stat
router.delete("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM hero_stats WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Stat not found" });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting stat:", err);
    res.status(500).json({ error: "Failed to delete hero stat" });
  }
});

export default router;
