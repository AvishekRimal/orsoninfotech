import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { DbRow, getPool } from "@/lib/server/db/pool";
import { attachAuthCookie, signAdminToken } from "@/lib/server/auth";
import { jsonError } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

interface AdminRow extends DbRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: string;
}

export async function POST(req: NextRequest) {
  try {
    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };
    if (!email || !password) {
      return jsonError("Email and password are required", 400);
    }

    const db = getPool();
    const rows = await db.query<AdminRow[]>(
      "SELECT id, name, email, password_hash, role FROM admins WHERE email = ? LIMIT 1",
      [email.trim().toLowerCase()]
    );

    const admin = rows[0];
    if (!admin) {
      return jsonError("Invalid email or password", 401);
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      return jsonError("Invalid email or password", 401);
    }

    const user = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };
    const token = signAdminToken(user);
    const res = NextResponse.json({ user, token });
    return attachAuthCookie(res, token);
  } catch (err) {
    console.error("Login error:", err);
    return jsonError("Failed to authenticate", 500);
  }
}
