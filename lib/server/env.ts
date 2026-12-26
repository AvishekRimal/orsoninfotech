import fs from "fs";
import path from "path";
import type { SecureContextOptions } from "tls";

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

  const caValue =
    process.env.DB_SSL_CA ||
    process.env.MARIADB_SSL_CA ||
    process.env.MYSQL_SSL_CA ||
    "";

  // SkySQL requires TLS; auto-enable it for *.skysql.com unless explicitly disabled.
  const isSkySqlHost = host.toLowerCase().endsWith(".skysql.com");
  const shouldUseSsl =
    rawSsl === "true" || rawSsl === "1" || Boolean(caValue) || isSkySqlHost;

  if (!shouldUseSsl) {
    return undefined;
  }

  const rejectUnauthorized =
    (process.env.DB_SSL_REJECT_UNAUTHORIZED ?? "true").trim().toLowerCase() !==
    "false";

  if (caValue) {
    if (caValue.includes("BEGIN CERTIFICATE")) {
      return { ca: caValue, rejectUnauthorized };
    }
    const resolvedCaPath = path.isAbsolute(caValue)
      ? caValue
      : path.resolve(process.cwd(), caValue);
    return {
      ca: fs.readFileSync(resolvedCaPath),
      rejectUnauthorized,
    };
  }

  return { rejectUnauthorized };
}

const DEV_JWT_SECRET = "orson-infotech-dev-secret-key";

// Anyone who can read the repository knows these values.
const PUBLIC_JWT_SECRETS = new Set([
  DEV_JWT_SECRET,
  "orson-infotech-change-this-secret-in-production",
  "change_me_to_a_long_random_string",
]);

export function getJwtSecret(): string {
  const secret = (process.env.JWT_SECRET || "").trim();
  if (process.env.NODE_ENV !== "production") {
    return secret || DEV_JWT_SECRET;
  }
  if (!secret || PUBLIC_JWT_SECRETS.has(secret)) {
    throw new Error(
      "JWT_SECRET is missing or uses a public example value. Set a long random JWT_SECRET to enable admin logins."
    );
  }
  return secret;
}

export function getServerEnv() {
  const dbHost = (
    process.env.DB_HOST ||
    process.env.MARIADB_HOST ||
    process.env.MYSQL_HOST ||
    "127.0.0.1"
  ).trim();

  return {
    db: {
      host: dbHost,
      port: Number(
        (
          process.env.DB_PORT ||
          process.env.MARIADB_PORT ||
          process.env.MYSQL_PORT ||
          "3306"
        ).trim()
      ),
      user: (
        process.env.DB_USER ||
        process.env.MARIADB_USER ||
        process.env.MYSQL_USER ||
        "root"
      ).trim(),
      password:
        process.env.DB_PASSWORD ??
        process.env.MARIADB_PASSWORD ??
        process.env.MYSQL_PASSWORD ??
        "",
      database: (
        process.env.DB_NAME ||
        process.env.MARIADB_DATABASE ||
        process.env.MYSQL_DATABASE ||
        "orsoninfotech"
      ).trim(),
      ssl: resolveDbSsl(dbHost),
      connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 5),
    },
  };
}
