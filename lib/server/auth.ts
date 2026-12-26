import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
import { getJwtSecret } from "./env";

export const AUTH_COOKIE_NAME = "orson_admin_token";

export interface AdminJwtPayload {
  id: number;
  email: string;
  name: string;
  role: string;
}

export function signAdminToken(admin: AdminJwtPayload): string {
  return jwt.sign(admin, getJwtSecret(), { expiresIn: "7d" });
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

  let jwtSecret: string;
  try {
    jwtSecret = getJwtSecret();
  } catch (err) {
    console.error(err);
    return {
      errorResponse: NextResponse.json(
        { error: "Admin login is not configured on this server" },
        { status: 500 }
      ),
    };
  }

  try {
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

/**
 * `?all=true` also returns drafts and hidden items, so it needs an admin session.
 */
export function resolveIncludeAll(
  req: NextRequest
):
  | { includeAll: boolean; errorResponse?: never }
  | { includeAll?: never; errorResponse: NextResponse } {
  if (req.nextUrl.searchParams.get("all") !== "true") {
    return { includeAll: false };
  }
  const auth = requireAdmin(req);
  if (auth.errorResponse) return { errorResponse: auth.errorResponse };
  return { includeAll: true };
}
