import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { DbRow, DbUpsertResult, getPool } from "../db/pool";
import { env } from "../config/env";
import { AuthenticatedRequest, requireAdmin } from "../middleware/auth";

const router = Router();

interface AdminRow extends DbRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: string;
}

function issueAuthCookie(
  res: Response,
  admin: { id: number; email: string; name: string; role: string }
) {
  const payload = {
    id: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
  };
  const token = jwt.sign(payload, env.jwtSecret, { expiresIn: "7d" });

  res.cookie("orson_admin_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return { user: payload, token };
}

router.get("/setup-status", async (_req, res: Response) => {
  try {
    const db = getPool();
    const rows = await db.query<DbRow[]>(
      "SELECT COUNT(*) AS cnt FROM admins"
    );
    const hasAdmin = Number(rows[0]?.cnt ?? 0) > 0;
    res.json({ hasAdmin });
  } catch (err) {
    console.error("Setup status error:", err);
    res.status(500).json({ error: "Failed to check admin setup status" });
  }
});

router.post("/setup", async (req, res: Response) => {
  try {
    const { email, password, confirmPassword } = req.body as {
      email?: string;
      password?: string;
      confirmPassword?: string;
    };

    const db = getPool();
    const countRows = await db.query<DbRow[]>(
      "SELECT COUNT(*) AS cnt FROM admins"
    );
    if (Number(countRows[0]?.cnt ?? 0) > 0) {
      res.status(403).json({
        error: "Admin account already exists. Please sign in.",
      });
      return;
    }

    const normalizedEmail = (email || "").trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      res.status(400).json({ error: "A valid email address is required" });
      return;
    }

    if (!password || password.length < 6) {
      res
        .status(400)
        .json({ error: "Password must be at least 6 characters" });
      return;
    }

    if (password !== confirmPassword) {
      res.status(400).json({ error: "Passwords do not match" });
      return;
    }

    const hash = await bcrypt.hash(password, 10);
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      ["Orson Admin", normalizedEmail, hash, "admin"]
    );

    const authData = issueAuthCookie(res, {
      id: Number(result.insertId),
      email: normalizedEmail,
      name: "Orson Admin",
      role: "admin",
    });

    res.status(201).json(authData);
  } catch (err) {
    console.error("Admin setup error:", err);
    res.status(500).json({ error: "Failed to create admin account" });
  }
});

router.post("/login", async (req, res: Response) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const db = getPool();
    const rows = await db.query<AdminRow[]>(
      "SELECT id, name, email, password_hash, role FROM admins WHERE email = ? LIMIT 1",
      [email.trim().toLowerCase()]
    );

    const admin = rows[0];
    if (!admin) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const authData = issueAuthCookie(res, admin);
    res.json(authData);
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Failed to authenticate" });
  }
});

router.post("/logout", (_req, res: Response) => {
  res.clearCookie("orson_admin_token");
  res.json({ success: true });
});

router.get("/me", requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  res.json({ user: req.admin });
});

export default router;
