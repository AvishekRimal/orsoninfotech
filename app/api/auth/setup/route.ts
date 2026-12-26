import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { attachAuthCookie, signAdminToken } from "@/lib/server/auth";
import { getJwtSecret } from "@/lib/server/env";
import { jsonError } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { email, password, confirmPassword } = (await req.json()) as {
      email?: string;
      password?: string;
      confirmPassword?: string;
    };

    const db = getPool();
    const countRows = await db.query<DbRow[]>(
      "SELECT COUNT(*) AS cnt FROM admins"
    );
    if (Number(countRows[0]?.cnt ?? 0) > 0) {
      return jsonError("Admin account already exists. Please sign in.", 403);
    }

    const normalizedEmail = (email || "").trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return jsonError("A valid email address is required", 400);
    }

    if (!password || password.length < 6) {
      return jsonError("Password must be at least 6 characters", 400);
    }

    if (password !== confirmPassword) {
      return jsonError("Passwords do not match", 400);
    }

    // Fail before creating the account if a session could not be issued for it.
    getJwtSecret();

    const hash = await bcrypt.hash(password, 10);
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      ["Orson Admin", normalizedEmail, hash, "admin"]
    );

    const user = {
      id: Number(result.insertId),
      email: normalizedEmail,
      name: "Orson Admin",
      role: "admin",
    };
    const token = signAdminToken(user);
    const res = NextResponse.json({ user, token }, { status: 201 });
    return attachAuthCookie(res, token);
  } catch (err) {
    console.error("Admin setup error:", err);
    return jsonError("Failed to create admin account", 500);
  }
}
