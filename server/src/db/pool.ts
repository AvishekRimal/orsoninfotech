import mariadb, { Pool, UpsertResult } from "mariadb";
import { env } from "../config/env";

let pool: Pool | null = null;

export interface DbRow {
  [column: string]: unknown;
}

export type DbUpsertResult = UpsertResult;

export async function ensureDatabaseExists(): Promise<void> {
  const connection = await mariadb.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
  });

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${env.db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.end();
}

export function getPool(): Pool {
  if (!pool) {
    pool = mariadb.createPool({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: env.db.database,
      connectionLimit: 10,
      insertIdAsNumber: true,
      bigIntAsNumber: true,
    });
  }
  return pool;
}
