import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";

// Keep database configuration lazy at build time.
// The app can build and serve its public shell before MySQL is configured.
// Database-backed features become available after DB_* variables are added.
const globalForDb = globalThis as typeof globalThis & {
  __cuireliteMysqlPool?: mysql.Pool;
};

export const pool =
  globalForDb.__cuireliteMysqlPool ??
  mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "database_not_configured",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "database_not_configured",
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 5),
    queueLimit: 0,
    charset: "utf8mb4",
    connectTimeout: 5000,
  });

globalForDb.__cuireliteMysqlPool = pool;

export const db = drizzle(pool);
