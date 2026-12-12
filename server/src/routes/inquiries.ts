import { Router, Request, Response } from "express";
import { DbRow, DbUpsertResult, getPool } from "../db/pool";
import { requireAdmin } from "../middleware/auth";

const router = Router();

// Public: submit course inquiry
router.post("/course-inquiries", async (req: Request, res: Response) => {
  try {
    const {
      course_id = null,
      course_title,
      name,
      email,
      phone,
      notes = "",
    } = req.body;
    if (!course_title || !name || !email || !phone) {
      res.status(400).json({
        error: "Course title, name, email, and phone are required",
      });
      return;
    }

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO course_inquiries (course_id, course_title, name, email, phone, notes) VALUES (?, ?, ?, ?, ?, ?)",
      [
        course_id ? Number(course_id) : null,
        String(course_title).trim(),
        String(name).trim(),
        String(email).trim(),
        String(phone).trim(),
        String(notes || "").trim(),
      ]
    );

    res.status(201).json({
      id: Number(result.insertId),
      message: "Inquiry submitted successfully",
    });
  } catch (err) {
    console.error("Error submitting course inquiry:", err);
    res.status(500).json({ error: "Failed to submit inquiry" });
  }
});

// Admin: list course inquiries
router.get(
  "/course-inquiries",
  requireAdmin,
  async (_req: Request, res: Response) => {
    try {
      const db = getPool();
      const rows = await db.query<DbRow[]>(
        "SELECT * FROM course_inquiries ORDER BY created_at DESC"
      );
      res.json({ inquiries: rows });
    } catch (err) {
      console.error("Error listing inquiries:", err);
      res.status(500).json({ error: "Failed to load inquiries" });
    }
  }
);

// Admin: update course inquiry status
router.patch(
  "/course-inquiries/:id",
  requireAdmin,
  async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const { status } = req.body;
      const db = getPool();
      await db.query("UPDATE course_inquiries SET status = ? WHERE id = ?", [
        status,
        id,
      ]);
      res.json({ success: true });
    } catch (err) {
      console.error("Error updating inquiry:", err);
      res.status(500).json({ error: "Failed to update inquiry" });
    }
  }
);

// Admin: delete all course inquiries
router.delete(
  "/course-inquiries",
  requireAdmin,
  async (_req: Request, res: Response) => {
    try {
      const db = getPool();
      await db.query("DELETE FROM course_inquiries");
      res.json({ success: true });
    } catch (err) {
      console.error("Error deleting all inquiries:", err);
      res.status(500).json({ error: "Failed to delete inquiries" });
    }
  }
);

// Admin: delete a single course inquiry
router.delete(
  "/course-inquiries/:id",
  requireAdmin,
  async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const db = getPool();
      const result = await db.query<DbUpsertResult>(
        "DELETE FROM course_inquiries WHERE id = ?",
        [id]
      );
      if (result.affectedRows === 0) {
        res.status(404).json({ error: "Inquiry not found" });
        return;
      }
      res.json({ success: true });
    } catch (err) {
      console.error("Error deleting inquiry:", err);
      res.status(500).json({ error: "Failed to delete inquiry" });
    }
  }
);

// Public: submit contact message
router.post("/contact", async (req: Request, res: Response) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      res.status(400).json({ error: "All fields are required" });
      return;
    }

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [
        String(name).trim(),
        String(email).trim(),
        String(subject).trim(),
        String(message).trim(),
      ]
    );

    res.status(201).json({
      id: Number(result.insertId),
      message: "Contact message sent successfully",
    });
  } catch (err) {
    console.error("Error submitting contact message:", err);
    res.status(500).json({ error: "Failed to send contact message" });
  }
});

// Admin: list contact messages
router.get("/contact", requireAdmin, async (_req: Request, res: Response) => {
  try {
    const db = getPool();
    const rows = await db.query<DbRow[]>(
      "SELECT * FROM contact_messages ORDER BY created_at DESC"
    );
    res.json({ messages: rows });
  } catch (err) {
    console.error("Error fetching messages:", err);
    res.status(500).json({ error: "Failed to fetch contact messages" });
  }
});

// Admin: update contact message status
router.patch(
  "/contact/:id",
  requireAdmin,
  async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const { status } = req.body;
      const db = getPool();
      await db.query("UPDATE contact_messages SET status = ? WHERE id = ?", [
        status,
        id,
      ]);
      res.json({ success: true });
    } catch (err) {
      console.error("Error updating message:", err);
      res.status(500).json({ error: "Failed to update message" });
    }
  }
);

// Admin: delete all contact messages
router.delete("/contact", requireAdmin, async (_req: Request, res: Response) => {
  try {
    const db = getPool();
    await db.query("DELETE FROM contact_messages");
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting all messages:", err);
    res.status(500).json({ error: "Failed to delete messages" });
  }
});

// Admin: delete a single contact message
router.delete(
  "/contact/:id",
  requireAdmin,
  async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const db = getPool();
      const result = await db.query<DbUpsertResult>(
        "DELETE FROM contact_messages WHERE id = ?",
        [id]
      );
      if (result.affectedRows === 0) {
        res.status(404).json({ error: "Contact message not found" });
        return;
      }
      res.json({ success: true });
    } catch (err) {
      console.error("Error deleting message:", err);
      res.status(500).json({ error: "Failed to delete message" });
    }
  }
);

export default router;
