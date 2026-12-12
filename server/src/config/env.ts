import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import type { SecureContextOptions } from "tls";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

export type DbSslConfig =
  | boolean
  | (SecureContextOptions & { rejectUnauthorized?: boolean });

function resolveDbSsl(host: string): DbSslConfig | undefined {
  const rawSsl = (
    process.env.DB_SSL ??
    process.env.MARIADB_SSL ??
    process.env.MYSQL_SSL ??
    ""
  )
    .trim()
    .toLowerCase();

  if (rawSsl === "false" || rawSsl === "0") {
    return undefined;
  }

  const caPath =
    process.env.DB_SSL_CA ||
    process.env.MARIADB_SSL_CA ||
    process.env.MYSQL_SSL_CA ||
    "";

  // SkySQL requires TLS; auto-enable it for *.skysql.com unless explicitly disabled.
  const isSkySqlHost = host.toLowerCase().endsWith(".skysql.com");
  const shouldUseSsl =
    rawSsl === "true" || rawSsl === "1" || Boolean(caPath) || isSkySqlHost;

  if (!shouldUseSsl) {
    return undefined;
  }

  const rejectUnauthorized =
    (process.env.DB_SSL_REJECT_UNAUTHORIZED ?? "true").trim().toLowerCase() !==
    "false";

  if (caPath) {
    const resolvedCaPath = path.isAbsolute(caPath)
      ? caPath
      : path.resolve(process.cwd(), caPath);
    return {
      ca: fs.readFileSync(resolvedCaPath),
      rejectUnauthorized,
    };
  }

  return { rejectUnauthorized };
}

const dbHost =
  process.env.DB_HOST ||
  process.env.MARIADB_HOST ||
  process.env.MYSQL_HOST ||
  "127.0.0.1";

export const env = {
  port: Number(process.env.PORT || 5000),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  db: {
    host: dbHost,
    port: Number(
      process.env.DB_PORT ||
        process.env.MARIADB_PORT ||
        process.env.MYSQL_PORT ||
        3306
    ),
    user:
      process.env.DB_USER ||
      process.env.MARIADB_USER ||
      process.env.MYSQL_USER ||
      "root",
    password:
      process.env.DB_PASSWORD ??
      process.env.MARIADB_PASSWORD ??
      process.env.MYSQL_PASSWORD ??
      "",
    database:
      process.env.DB_NAME ||
      process.env.MARIADB_DATABASE ||
      process.env.MYSQL_DATABASE ||
      "orsoninfotech",
    ssl: resolveDbSsl(dbHost),
  },
  jwtSecret: process.env.JWT_SECRET || "orson-infotech-dev-secret-key",
};
