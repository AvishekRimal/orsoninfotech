import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

export const env = {
  port: Number(process.env.PORT || 5000),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  db: {
    host:
      process.env.DB_HOST ||
      process.env.MARIADB_HOST ||
      process.env.MYSQL_HOST ||
      "127.0.0.1",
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
  },
  jwtSecret: process.env.JWT_SECRET || "orson-infotech-dev-secret-key",
  adminEmail: process.env.ADMIN_EMAIL || "admin@orsoninfotech.com",
  adminPassword: process.env.ADMIN_PASSWORD || "Admin@123",
};
