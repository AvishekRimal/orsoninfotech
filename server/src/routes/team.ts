import { Router, Request, Response } from "express";
import { DbRow, DbUpsertResult, getPool } from "../db/pool";
import { requireAdmin } from "../middleware/auth";

const router = Router();

function formatMember(row: DbRow) {
  return {
    ...row,
    is_active: Boolean(row.is_active),
    image: row.image_id ? `/api/media/${row.image_id}` : "/logo.png",
  };
}

router.get("/", async (req: Request, res: Response) => {
  try {
    const includeAll = req.query.all === "true";
    const db = getPool();
    const sql = includeAll
      ? "SELECT * FROM team_members ORDER BY display_order ASC, id ASC"
      : "SELECT * FROM team_members WHERE is_active = 1 ORDER BY display_order ASC, id ASC";
    const rows = await db.query<DbRow[]>(sql);
    res.json({ team: rows.map(formatMember) });
  } catch (err) {
    console.error("Error fetching team:", err);
    res.status(500).json({ error: "Failed to fetch team members" });
  }
});

router.post("/", requireAdmin, async (req: Request, res: Response) => {
  try {
    const {
      name,
      role,
      image_id = null,
      display_order = 0,
      is_active = true,
    } = req.body;
    if (!name || !role) {
      res.status(400).json({ error: "Name and role are required" });
      return;
    }
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO team_members (name, role, image_id, display_order, is_active) VALUES (?, ?, ?, ?, ?)",
      [
        String(name).trim(),
        String(role).trim(),
        image_id ? Number(image_id) : null,
        Number(display_order),
        is_active ? 1 : 0,
      ]
    );
    const rows = await db.query<DbRow[]>(
      "SELECT * FROM team_members WHERE id = ?",
      [result.insertId]
    );
    res.status(201).json({ member: formatMember(rows[0]) });
  } catch (err) {
    console.error("Error creating team member:", err);
    res.status(500).json({ error: "Failed to create team member" });
  }
});

router.put("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const {
      name,
      role,
      image_id = null,
      display_order = 0,
      is_active = true,
    } = req.body;
    if (!name || !role) {
      res.status(400).json({ error: "Name and role are required" });
      return;
    }
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "UPDATE team_members SET name = ?, role = ?, image_id = ?, display_order = ?, is_active = ? WHERE id = ?",
      [
        String(name).trim(),
        String(role).trim(),
        image_id ? Number(image_id) : null,
        Number(display_order),
        is_active ? 1 : 0,
        id,
      ]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Team member not found" });
      return;
    }
    const rows = await db.query<DbRow[]>(
      "SELECT * FROM team_members WHERE id = ?",
      [id]
    );
    res.json({ member: formatMember(rows[0]) });
  } catch (err) {
    console.error("Error updating team member:", err);
    res.status(500).json({ error: "Failed to update team member" });
  }
});

router.delete("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM team_members WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Team member not found" });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting team member:", err);
    res.status(500).json({ error: "Failed to delete team member" });
  }
});

export default router;
