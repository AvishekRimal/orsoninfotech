import { Router, Request, Response } from "express";
import { DbRow, DbUpsertResult, getPool } from "../db/pool";
import { requireAdmin } from "../middleware/auth";
import { parseJsonArray, parseJsonObject, parseStringList, toSlug } from "../utils/slug";

const router = Router();

interface BlogContent {
  intro: string;
  sections: {
    heading: string;
    body: string;
    bullets?: string[];
    code?: {
      language: string;
      code: string;
    };
  }[];
  conclusion: string;
}

function formatBlog(row: DbRow) {
  const defaultContent: BlogContent = {
    intro: "",
    sections: [],
    conclusion: "",
  };
  const content = parseJsonObject<BlogContent>(row.content, defaultContent);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    date: row.published_date,
    published_date: row.published_date,
    readTime: row.read_time,
    read_time: row.read_time,
    author: {
      name: row.author_name,
      role: row.author_role,
      avatar: row.author_avatar_id
        ? `/api/media/${row.author_avatar_id}`
        : "/logo.png",
    },
    author_name: row.author_name,
    author_role: row.author_role,
    author_avatar_id: row.author_avatar_id,
    image_id: row.image_id,
    image: row.image_id ? `/api/media/${row.image_id}` : "/banner.png",
    featured: Boolean(row.is_featured),
    is_featured: Boolean(row.is_featured),
    is_published: Boolean(row.is_published),
    tags: parseJsonArray<string>(row.tags),
    content,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// Public: list blog posts
router.get("/", async (req: Request, res: Response) => {
  try {
    const includeAll = req.query.all === "true";
    const featuredOnly = req.query.featured === "true";
    const category =
      typeof req.query.category === "string" ? req.query.category.trim() : "";
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    const limit = req.query.limit ? Number(req.query.limit) : null;
    const offset = req.query.offset ? Math.max(0, Number(req.query.offset) || 0) : 0;

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (!includeAll) {
      conditions.push("is_published = 1");
    }
    if (featuredOnly) {
      conditions.push("is_featured = 1");
    }
    if (category && category !== "All") {
      conditions.push("category = ?");
      params.push(category);
    }
    if (search) {
      conditions.push(
        "(title LIKE ? OR excerpt LIKE ? OR category LIKE ? OR CAST(tags AS CHAR) LIKE ?)"
      );
      const pattern = `%${search}%`;
      params.push(pattern, pattern, pattern, pattern);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    let sql = `SELECT * FROM blog_posts ${where} ORDER BY is_featured DESC, id DESC`;
    const queryParams = [...params];
    if (limit && Number.isInteger(limit) && limit > 0) {
      sql += " LIMIT ? OFFSET ?";
      queryParams.push(limit, offset);
    }

    const db = getPool();
    const [rows, countRows, activeCountRows, catRows] = await Promise.all([
      db.query<DbRow[]>(sql, queryParams),
      db.query<DbRow[]>(`SELECT COUNT(*) AS total FROM blog_posts ${where}`, params),
      db.query<DbRow[]>(
        "SELECT COUNT(*) AS total FROM blog_posts WHERE is_published = 1"
      ),
      db.query<DbRow[]>(
        "SELECT DISTINCT category FROM blog_posts WHERE is_published = 1 ORDER BY category ASC"
      ),
    ]);

    const total = Number(countRows[0]?.total ?? 0);
    const totalActive = Number(activeCountRows[0]?.total ?? 0);

    res.json({
      posts: rows.map(formatBlog),
      categories: ["All", ...catRows.map((c) => String(c.category))],
      total,
      totalActive,
      hasMore: offset + rows.length < total,
    });
  } catch (err) {
    console.error("Error fetching blog posts:", err);
    res.status(500).json({ error: "Failed to fetch blog posts" });
  }
});

// Public: get single blog post by slug
router.get("/:slug", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const db = getPool();
    const rows = await db.query<DbRow[]>(
      "SELECT * FROM blog_posts WHERE slug = ? LIMIT 1",
      [slug]
    );

    if (!rows[0]) {
      res.status(404).json({ error: "Blog post not found" });
      return;
    }

    const post = formatBlog(rows[0]);
    const relatedRows = await db.query<DbRow[]>(
      "SELECT * FROM blog_posts WHERE is_published = 1 AND slug != ? ORDER BY (category = ?) DESC, id DESC LIMIT 3",
      [slug, post.category]
    );

    res.json({
      post,
      relatedPosts: relatedRows.map(formatBlog),
    });
  } catch (err) {
    console.error("Error fetching blog post:", err);
    res.status(500).json({ error: "Failed to fetch blog post" });
  }
});

// Admin: create blog post
router.post("/", requireAdmin, async (req: Request, res: Response) => {
  try {
    const {
      title,
      slug,
      excerpt,
      category,
      published_date = new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      read_time = "5 min read",
      author_name = "Orson Engineering Team",
      author_role = "Software Architect",
      author_avatar_id = null,
      image_id = null,
      is_featured = false,
      is_published = true,
      tags = [],
      content = { intro: "", sections: [], conclusion: "" },
    } = req.body;

    if (!title || !excerpt || !category) {
      res
        .status(400)
        .json({ error: "Title, excerpt, and category are required" });
      return;
    }

    const finalSlug = toSlug(slug || title) || `post-${Date.now()}`;
    const tagsArr = parseStringList(tags);

    const normalizedContent =
      typeof content === "string" ? JSON.parse(content) : content;

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      `INSERT INTO blog_posts
       (slug, title, excerpt, category, published_date, read_time, author_name, author_role, author_avatar_id, image_id, is_featured, tags, content, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        finalSlug,
        String(title).trim(),
        String(excerpt).trim(),
        String(category).trim(),
        String(published_date).trim(),
        String(read_time).trim(),
        String(author_name).trim(),
        String(author_role).trim(),
        author_avatar_id ? Number(author_avatar_id) : null,
        image_id ? Number(image_id) : null,
        is_featured ? 1 : 0,
        JSON.stringify(tagsArr),
        JSON.stringify(normalizedContent),
        is_published ? 1 : 0,
      ]
    );

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM blog_posts WHERE id = ?",
      [result.insertId]
    );
    res.status(201).json({ post: formatBlog(rows[0]) });
  } catch (err) {
    console.error("Error creating blog post:", err);
    res.status(500).json({ error: "Failed to create blog post" });
  }
});

// Admin: update blog post
router.put("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const {
      title,
      slug,
      excerpt,
      category,
      published_date,
      read_time = "5 min read",
      author_name = "Orson Engineering Team",
      author_role = "Software Architect",
      author_avatar_id = null,
      image_id = null,
      is_featured = false,
      is_published = true,
      tags = [],
      content = { intro: "", sections: [], conclusion: "" },
    } = req.body;

    const finalSlug = toSlug(slug || title);
    const tagsArr = parseStringList(tags);
    const normalizedContent =
      typeof content === "string" ? JSON.parse(content) : content;

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      `UPDATE blog_posts
       SET slug = ?, title = ?, excerpt = ?, category = ?, published_date = ?, read_time = ?, author_name = ?, author_role = ?, author_avatar_id = ?, image_id = ?, is_featured = ?, tags = ?, content = ?, is_published = ?
       WHERE id = ?`,
      [
        finalSlug,
        String(title).trim(),
        String(excerpt).trim(),
        String(category).trim(),
        String(published_date || "Updated").trim(),
        String(read_time).trim(),
        String(author_name).trim(),
        String(author_role).trim(),
        author_avatar_id ? Number(author_avatar_id) : null,
        image_id ? Number(image_id) : null,
        is_featured ? 1 : 0,
        JSON.stringify(tagsArr),
        JSON.stringify(normalizedContent),
        is_published ? 1 : 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Blog post not found" });
      return;
    }

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM blog_posts WHERE id = ?",
      [id]
    );
    res.json({ post: formatBlog(rows[0]) });
  } catch (err) {
    console.error("Error updating blog post:", err);
    res.status(500).json({ error: "Failed to update blog post" });
  }
});

// Admin: delete blog post
router.delete("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM blog_posts WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Blog post not found" });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting blog post:", err);
    res.status(500).json({ error: "Failed to delete blog post" });
  }
});

export default router;
