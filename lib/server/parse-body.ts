import { NextRequest, NextResponse } from "next/server";
import * as yup from "yup";
import { jsonError } from "./utils";

/** Read a flat JSON body and return it trimmed and checked, or a 400 response. */
export async function parseBody<S extends yup.AnyObjectSchema>(
  req: NextRequest,
  schema: S
): Promise<
  | { data: yup.InferType<S>; errorResponse?: never }
  | { data?: never; errorResponse: NextResponse }
> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { errorResponse: jsonError("Invalid request body", 400) };
  }
  // The forms are flat. Nested values are rejected here because yup's string
  // transforms throw on objects instead of reporting a validation error.
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.values(body).some((v) => v !== null && typeof v === "object")
  ) {
    return { errorResponse: jsonError("Invalid request body", 400) };
  }

  try {
    const data = await schema.validate(body, { stripUnknown: true });
    return { data };
  } catch (err) {
    if (err instanceof yup.ValidationError) {
      return { errorResponse: jsonError(err.message, 400) };
    }
    throw err;
  }
}
