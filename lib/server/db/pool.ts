import mariadb, { Pool, UpsertResult } from "mariadb";
import { getServerEnv } from "../env";

export interface DbRow {
  [column: string]: unknown;
}

export type DbUpsertResult = UpsertResult;

const globalForDb = globalThis as unknown as {
  __orsonMariaPool?: Pool;
};

function getBaseConnectionConfig() {
  const env = getServerEnv();
  return {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    connectTimeout: 15000,
    ...(env.db.ssl !== undefined ? { ssl: env.db.ssl } : {}),
  };
}

export async function ensureDatabaseExists(): Promise<void> {
  const env = getServerEnv();
  const connection = await mariadb.createConnection(getBaseConnectionConfig());
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${env.db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.end();
}

export function getPool(): Pool {
  if (!globalForDb.__orsonMariaPool) {
    const env = getServerEnv();
    globalForDb.__orsonMariaPool = mariadb.createPool({
      ...getBaseConnectionConfig(),
      database: env.db.database,
      connectionLimit: env.db.connectionLimit,
      minimumIdle: 1,
      acquireTimeout: 15000,
      idleTimeout: 60,
      insertIdAsNumber: true,
      bigIntAsNumber: true,
    });
  }
  return globalForDb.__orsonMariaPool;
}
