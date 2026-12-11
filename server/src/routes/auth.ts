import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { DbRow, getPool } from "../db/pool";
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

    res.json({ user: payload, token });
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
