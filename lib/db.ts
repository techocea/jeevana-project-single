import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "@/drizzle/schema";


const connectionString = process.env.DATABASE_URL!;

const globalForDb = globalThis as unknown as {
  conn: postgres.Sql | undefined;
};

const conn =
    globalForDb.conn ??
    postgres(connectionString, {
      prepare: false, // Required if using Transaction Mode (port 6543)
      max: process.env.NODE_ENV === "production" ? 10 : 1,
      idle_timeout: 20, // Automatically close idle connections after 20s
      connect_timeout: 10,
    });

if (!process.env.DATABASE_URL) {
    globalForDb.conn = conn;
}

export const db = drizzle(conn, { schema });
