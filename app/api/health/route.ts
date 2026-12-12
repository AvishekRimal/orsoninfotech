import { NextResponse } from "next/server";
import { getPool } from "@/lib/server/db/pool";
import { getServerEnv } from "@/lib/server/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const env = getServerEnv();
  const configuredHost = Boolean(
    process.env.DB_HOST || process.env.MARIADB_HOST || process.env.MYSQL_HOST
  );

  try {
    const db = getPool();
    await db.query("SELECT 1 AS ok");
    return NextResponse.json({
      ok: true,
      service: "orsoninfotech-nextjs-api",
      db: {
        connected: true,
        configuredHost,
        port: env.db.port,
        sslEnabled: env.db.ssl !== undefined,
      },
    });
  } catch (err) {
    const sqlErr = err as {
      code?: string;
      errno?: number;
      cause?: { code?: string; errno?: number };
    };
    return NextResponse.json(
      {
        ok: false,
        service: "orsoninfotech-nextjs-api",
        db: {
          connected: false,
          configuredHost,
          port: env.db.port,
          sslEnabled: env.db.ssl !== undefined,
          errorCode: sqlErr.cause?.code || sqlErr.code || "UNKNOWN",
          errorErrno: sqlErr.cause?.errno || sqlErr.errno || null,
        },
      },
      { status: 500 }
    );
  }
}
