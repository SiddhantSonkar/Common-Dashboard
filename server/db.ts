import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set.");
}

// Example MySQL connection string:
// mysql://user:password@localhost:3306/testdb
const pool = mysql.createPool(process.env.DATABASE_URL);
// const pool = mysql.createPool({
//   host: "localhost",
//   user: "root",
//   password: "password",
//   database: "testdb",
// });

// export const db = drizzle(pool, { schema });
export const db = drizzle(pool, {
  schema,
  mode: "default", // ✅ REQUIRED
});

