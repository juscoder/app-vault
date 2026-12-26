import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as appSchema from "./schema";
import * as authSchema from "./auth-schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Falta DATABASE_URL. Configura la variable en el archivo .env.local.");
}

const sql = neon(databaseUrl);
const schema = { ...appSchema, ...authSchema };

export const db = drizzle(sql, { schema });
