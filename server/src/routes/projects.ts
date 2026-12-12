import { Router, Request, Response } from "express";
import { DbRow, DbUpsertResult, getPool } from "../db/pool";
import { requireAdmin } from "../middleware/auth";
import { parseJsonArray, parseStringList, toSlug } from "../utils/slug";

const router = Router();

function formatProject(row: DbRow) {
  return {
    ...row,
    technologies: parseJsonArray<string>(row.technologies),
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    image: row.image_id ? `/api/media/${row.image_id}` : "/banner.png",
  };
}

// Public: list projects
router.get("/", async (req: Request, res: Response) => {
  try {
    const includeAll = req.query.all === "true";
    const featuredOnly = req.query.featured === "true";
    const category =
      typeof req.query.category === "string" ? req.query.category.trim() : "";
    const limit = req.query.limit ? Number(req.query.limit) : null;
    const offset = req.query.offset ? Math.max(0, Number(req.query.offset) || 0) : 0;

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (!includeAll) {
      conditions.push("is_active = 1");
    }
    if (featuredOnly) {
      conditions.push("is_featured = 1");
    }
    if (category && category !== "All") {
      conditions.push("category = ?");
      params.push(category);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    let sql = `SELECT * FROM projects ${where} ORDER BY display_order ASC, id DESC`;
    const queryParams = [...params];
    if (limit && Number.isInteger(limit) && limit > 0) {
      sql += " LIMIT ? OFFSET ?";
      queryParams.push(limit, offset);
    }

    const db = getPool();
    const [rows, countRows, activeCountRows, catRows] = await Promise.all([
      db.query<DbRow[]>(sql, queryParams),
      db.query<DbRow[]>(`SELECT COUNT(*) AS total FROM projects ${where}`, params),
      db.query<DbRow[]>(
        "SELECT COUNT(*) AS total FROM projects WHERE is_active = 1"
      ),
      db.query<DbRow[]>(
        "SELECT DISTINCT category FROM projects WHERE is_active = 1 ORDER BY category ASC"
      ),
    ]);

    const total = Number(countRows[0]?.total ?? 0);
    const totalActive = Number(activeCountRows[0]?.total ?? 0);

    res.json({
      projects: rows.map(formatProject),
      categories: ["All", ...catRows.map((c) => String(c.category))],
      total,
      totalActive,
      hasMore: offset + rows.length < total,
    });
  } catch (err) {
    console.error("Error fetching projects:", err);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

// Admin: create project
router.post("/", requireAdmin, async (req: Request, res: Response) => {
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
    } = req.body;

    if (!title || !category || !description) {
      res
        .status(400)
        .json({ error: "Title, category, and description are required" });
      return;
    }

    const finalSlug = toSlug(slug || title) || `project-${Date.now()}`;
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
    res.status(201).json({ project: formatProject(rows[0]) });
  } catch (err) {
    console.error("Error creating project:", err);
    res.status(500).json({ error: "Failed to create project" });
  }
});

// Admin: update project
router.put("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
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
    } = req.body;

    const finalSlug = toSlug(slug || title);
    const techArray = parseStringList(technologies);

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      `UPDATE projects
       SET title = ?, slug = ?, category = ?, description = ?, technologies = ?, image_id = ?, project_url = ?, is_featured = ?, display_order = ?, is_active = ?
       WHERE id = ?`,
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
        id,
      ]
    );

    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Project not found" });
      return;
    }

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM projects WHERE id = ?",
      [id]
    );
    res.json({ project: formatProject(rows[0]) });
  } catch (err) {
    console.error("Error updating project:", err);
    res.status(500).json({ error: "Failed to update project" });
  }
});

// Admin: delete project
router.delete("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM projects WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Project not found" });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting project:", err);
    res.status(500).json({ error: "Failed to delete project" });
  }
});

export default router;
