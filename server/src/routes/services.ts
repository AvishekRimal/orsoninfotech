import { Router, Request, Response } from "express";
import { DbRow, DbUpsertResult, getPool } from "../db/pool";
import { requireAdmin } from "../middleware/auth";
import { toSlug } from "../utils/slug";

const router = Router();

function formatService(row: DbRow) {
  return {
    ...row,
    is_active: Boolean(row.is_active),
    image_url: row.image_id ? `/api/media/${row.image_id}` : null,
  };
}

// Public: get services
router.get("/", async (req: Request, res: Response) => {
  try {
    const includeAll = req.query.all === "true";
    const db = getPool();
    const sql = includeAll
      ? "SELECT * FROM services ORDER BY display_order ASC, id ASC"
      : "SELECT * FROM services WHERE is_active = 1 ORDER BY display_order ASC, id ASC";
    const rows = await db.query<DbRow[]>(sql);
    res.json({ services: rows.map(formatService) });
  } catch (err) {
    console.error("Error fetching services:", err);
    res.status(500).json({ error: "Failed to fetch services" });
  }
});

// Admin: create service
router.post("/", requireAdmin, async (req: Request, res: Response) => {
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
    } = req.body;

    if (!title || !description) {
      res.status(400).json({ error: "Title and description are required" });
      return;
    }

    const finalSlug = toSlug(slug || title) || `service-${Date.now()}`;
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
    res.status(201).json({ service: formatService(rows[0]) });
  } catch (err) {
    console.error("Error creating service:", err);
    res.status(500).json({ error: "Failed to create service" });
  }
});

// Admin: update service
router.put("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const {
      title,
      slug,
      description,
      icon_name = "Code",
      link = "/projects",
      image_id = null,
      display_order = 0,
      is_active = true,
    } = req.body;

    const finalSlug = toSlug(slug || title);
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "UPDATE services SET title = ?, slug = ?, description = ?, icon_name = ?, link = ?, image_id = ?, display_order = ?, is_active = ? WHERE id = ?",
      [
        String(title).trim(),
        finalSlug,
        String(description).trim(),
        String(icon_name),
        String(link),
        image_id ? Number(image_id) : null,
        Number(display_order),
        is_active ? 1 : 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Service not found" });
      return;
    }

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM services WHERE id = ?",
      [id]
    );
    res.json({ service: formatService(rows[0]) });
  } catch (err) {
    console.error("Error updating service:", err);
    res.status(500).json({ error: "Failed to update service" });
  }
});

// Admin: delete service
router.delete("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM services WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Service not found" });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting service:", err);
    res.status(500).json({ error: "Failed to delete service" });
  }
});

export default router;
