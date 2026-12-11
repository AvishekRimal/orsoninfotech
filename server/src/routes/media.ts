import { Router, Request, Response } from "express";
import multer from "multer";
import { DbRow, DbUpsertResult, getPool } from "../db/pool";
import { requireAdmin } from "../middleware/auth";

const router = Router();

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max per file
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files (JPEG, PNG, WebP, GIF, SVG) are allowed"));
    }
  },
});

interface MediaRow extends DbRow {
  id: number;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  data: Buffer;
  alt_text: string | null;
  created_at: Date;
}

// List all media metadata (Admin)
router.get("/", requireAdmin, async (_req: Request, res: Response) => {
  try {
    const db = getPool();
    const rows = await db.query<DbRow[]>(
      "SELECT id, original_name, mime_type, size_bytes, alt_text, created_at FROM media_files ORDER BY id DESC LIMIT 100"
    );
    const files = rows.map((row) => ({
      ...row,
      url: `/api/media/${row.id}`,
    }));
    res.json({ files });
  } catch (err) {
    console.error("Error listing media:", err);
    res.status(500).json({ error: "Failed to list media files" });
  }
});

// Upload image file directly into MariaDB LONGBLOB (Admin)
router.post(
  "/upload",
  requireAdmin,
  upload.single("file"),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No image file provided" });
        return;
      }

      const altText =
        typeof req.body?.alt_text === "string" ? req.body.alt_text.trim() : null;

      const db = getPool();
      const result = await db.query<DbUpsertResult>(
        "INSERT INTO media_files (original_name, mime_type, size_bytes, data, alt_text) VALUES (?, ?, ?, ?, ?)",
        [
          req.file.originalname,
          req.file.mimetype,
          req.file.size,
          req.file.buffer,
          altText,
        ]
      );

      res.status(201).json({
        id: Number(result.insertId),
        url: `/api/media/${result.insertId}`,
        original_name: req.file.originalname,
        mime_type: req.file.mimetype,
        size_bytes: req.file.size,
      });
    } catch (err) {
      console.error("Error uploading file to DB:", err);
      res.status(500).json({ error: "Failed to save image to database" });
    }
  }
);

// Stream image binary directly from MariaDB
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Invalid media ID" });
      return;
    }

    const db = getPool();
    const rows = await db.query<MediaRow[]>(
      "SELECT id, original_name, mime_type, size_bytes, data FROM media_files WHERE id = ? LIMIT 1",
      [id]
    );

    const file = rows[0];
    if (!file) {
      res.status(404).json({ error: "Media file not found" });
      return;
    }

    res.setHeader("Content-Type", file.mime_type);
    res.setHeader("Content-Length", String(file.size_bytes));
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${file.original_name.replace(/"/g, "")}"`
    );
    res.send(Buffer.from(file.data));
  } catch (err) {
    console.error("Error serving media from DB:", err);
    res.status(500).json({ error: "Failed to fetch media" });
  }
});

// Delete media file (Admin)
router.delete("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Invalid media ID" });
      return;
    }

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM media_files WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: "Media file not found" });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting media:", err);
    res.status(500).json({ error: "Failed to delete media" });
  }
});

export default router;
