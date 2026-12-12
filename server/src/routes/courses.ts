import { Router, Request, Response } from "express";
import { DbRow, DbUpsertResult, getPool } from "../db/pool";
import { requireAdmin } from "../middleware/auth";
import { parseJsonArray, parseStringList, toSlug } from "../utils/slug";

const router = Router();

function formatCourse(row: DbRow) {
  return {
    ...row,
    highlights: parseJsonArray<string>(row.highlights),
    is_featured: Boolean(row.is_featured),
    recommended: Boolean(row.recommended),
    is_active: Boolean(row.is_active),
    categoryIcon: row.category_icon,
    enrollLink: row.enroll_link,
    image: row.image_id ? `/api/media/${row.image_id}` : "/banner.png",
  };
}

// Public: list courses
router.get("/", async (req: Request, res: Response) => {
  try {
    const includeAll = req.query.all === "true";
    const featuredOnly = req.query.featured === "true";
    const recommendedOnly = req.query.recommended === "true";
    const category =
      typeof req.query.category === "string" ? req.query.category.trim() : "";
    const level =
      typeof req.query.level === "string" ? req.query.level.trim() : "";
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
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
    if (recommendedOnly) {
      conditions.push("recommended = 1");
    }
    if (category && category !== "All") {
      conditions.push("category = ?");
      params.push(category);
    }
    if (level && level !== "All") {
      conditions.push("level = ?");
      params.push(level);
    }
    if (search) {
      conditions.push(
        "(title LIKE ? OR description LIKE ? OR category LIKE ? OR CAST(highlights AS CHAR) LIKE ?)"
      );
      const pattern = `%${search}%`;
      params.push(pattern, pattern, pattern, pattern);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    let sql = `SELECT * FROM courses ${where} ORDER BY display_order ASC, id ASC`;
    const queryParams = [...params];
    if (limit && Number.isInteger(limit) && limit > 0) {
      sql += " LIMIT ? OFFSET ?";
      queryParams.push(limit, offset);
    }

    const db = getPool();
    const [rows, countRows, activeCountRows, catRows] = await Promise.all([
      db.query<DbRow[]>(sql, queryParams),
      db.query<DbRow[]>(`SELECT COUNT(*) AS total FROM courses ${where}`, params),
      db.query<DbRow[]>(
        "SELECT COUNT(*) AS total FROM courses WHERE is_active = 1"
      ),
      db.query<DbRow[]>(
        "SELECT DISTINCT category FROM courses WHERE is_active = 1 ORDER BY category ASC"
      ),
    ]);

    const total = Number(countRows[0]?.total ?? 0);
    const totalActive = Number(activeCountRows[0]?.total ?? 0);

    res.json({
      courses: rows.map(formatCourse),
      categories: ["All", ...catRows.map((c) => String(c.category))],
      total,
      totalActive,
      hasMore: offset + rows.length < total,
    });
  } catch (err) {
    console.error("Error fetching courses:", err);
    res.status(500).json({ error: "Failed to fetch training courses" });
  }
});

// Admin: create course
router.post("/", requireAdmin, async (req: Request, res: Response) => {
  try {
    const {
      title,
      slug,
      category,
      category_icon = "💻",
      description,
      image_id = null,
      is_featured = false,
      recommended = false,
      duration = "2 Months",
      level = "All Levels",
      link = "",
      enroll_link = "",
      highlights = [],
      display_order = 0,
      is_active = true,
    } = req.body;

    if (!title || !category || !description) {
      res
        .status(400)
        .json({ error: "Title, category, and description are required" });
      return;
    }

    const finalSlug = toSlug(slug || title) || `course-${Date.now()}`;
    const highlightsArr = parseStringList(highlights);

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      `INSERT INTO courses
       (slug, title, category, category_icon, description, image_id, is_featured, recommended, duration, level, link, enroll_link, highlights, display_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        finalSlug,
        String(title).trim(),
        String(category).trim(),
        String(category_icon).trim() || "💻",
        String(description).trim(),
        image_id ? Number(image_id) : null,
        is_featured ? 1 : 0,
        recommended ? 1 : 0,
        String(duration).trim(),
        level,
        String(link || "").trim(),
        String(enroll_link || "").trim(),
        JSON.stringify(highlightsArr),
        Number(display_order),
        is_active ? 1 : 0,
      ]
    );

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM courses WHERE id = ?",
      [result.insertId]
    );
    res.status(201).json({ course: formatCourse(rows[0]) });
  } catch (err) {
    console.error("Error creating course:", err);
    res.status(500).json({ error: "Failed to create training course" });
  }
});

// Admin: update course
router.put("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const {
      title,
      slug,
      category,
      category_icon = "💻",
      description,
      image_id = null,
      is_featured = false,
      recommended = false,
      duration = "2 Months",
      level = "All Levels",
      link = "",
      enroll_link = "",
      highlights = [],
      display_order = 0,
      is_active = true,
    } = req.body;

    const finalSlug = toSlug(slug || title);
    const highlightsArr = parseStringList(highlights);

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      `UPDATE courses
       SET slug = ?, title = ?, category = ?, category_icon = ?, description = ?, image_id = ?, is_featured = ?, recommended = ?, duration = ?, level = ?, link = ?, enroll_link = ?, highlights = ?, display_order = ?, is_active = ?
       WHERE id = ?`,
      [
        finalSlug,
        String(title).trim(),
        String(category).trim(),
        String(category_icon).trim() || "💻",
        String(description).trim(),
        image_id ? Number(image_id) : null,
        is_featured ? 1 : 0,
        recommended ? 1 : 0,
        String(duration).trim(),
        level,
        String(link || "").trim(),
        String(enroll_link || "").trim(),
        JSON.stringify(highlightsArr),
        Number(display_order),
        is_active ? 1 : 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Course not found" });
      return;
    }

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM courses WHERE id = ?",
      [id]
    );
    res.json({ course: formatCourse(rows[0]) });
  } catch (err) {
    console.error("Error updating course:", err);
    res.status(500).json({ error: "Failed to update training course" });
  }
});

// Admin: delete course
router.delete("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM courses WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Course not found" });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting course:", err);
    res.status(500).json({ error: "Failed to delete training course" });
  }
});

export default router;
