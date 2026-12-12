import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { jsonError } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4MB (stays under Vercel's 4.5MB serverless payload limit)

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return jsonError("No image file provided", 400);
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return jsonError(
        "Only image files (JPEG, PNG, WebP, GIF, SVG) are allowed",
        400
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return jsonError("Image file size must be 4MB or less", 400);
    }

    const rawAltText = formData.get("alt_text");
    const altText =
      typeof rawAltText === "string" && rawAltText.trim()
        ? rawAltText.trim()
        : null;

    const buffer = Buffer.from(await file.arrayBuffer());
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO media_files (original_name, mime_type, size_bytes, data, alt_text) VALUES (?, ?, ?, ?, ?)",
      [file.name, file.type, file.size, buffer, altText]
    );

    const id = Number(result.insertId);
    return NextResponse.json(
      {
        id,
        url: `/api/media/${id}`,
        original_name: file.name,
        mime_type: file.type,
        size_bytes: file.size,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error uploading file to DB:", err);
    return jsonError("Failed to save image to database", 500);
  }
}
