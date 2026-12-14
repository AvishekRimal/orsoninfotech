import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "./env";

export const AUTH_COOKIE_NAME = "orson_admin_token";

export interface AdminJwtPayload {
  id: number;
  email: string;
  name: string;
  role: string;
}

export function signAdminToken(admin: AdminJwtPayload): string {
  const { jwtSecret } = getServerEnv();
  return jwt.sign(admin, jwtSecret, { expiresIn: "7d" });
}

export function attachAuthCookie(
  response: NextResponse,
  token: string
): NextResponse {
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return response;
}

export function clearAuthCookie(response: NextResponse): NextResponse {
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export function requireAdmin(
  req: NextRequest
):
  | { admin: AdminJwtPayload; errorResponse?: never }
  | { admin?: never; errorResponse: NextResponse } {
  const cookieToken = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  const authHeader = req.headers.get("authorization");
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : undefined;

  const token = cookieToken || bearerToken;
  if (!token) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  try {
    const { jwtSecret } = getServerEnv();
    const admin = jwt.verify(token, jwtSecret) as AdminJwtPayload;
    return { admin };
  } catch {
    return {
      errorResponse: NextResponse.json(
        { error: "Invalid or expired session" },
        { status: 401 }
      ),
    };
  }
}
