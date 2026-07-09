import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(8080),
  DATABASE_URL: z.string().min(1),
  GOOGLE_CLOUD_PROJECT: z.string().min(1).optional(),
  GCS_BUCKET: z.string().min(1),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),
  SOURCE_GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),
  FIREBASE_PROJECT_ID: z.string().min(1).optional(),
  FIREBASE_CLIENT_EMAIL: z.string().min(1).optional(),
  FIREBASE_PRIVATE_KEY: z.string().min(1).optional(),
  ADMIN_EMAIL_ALLOWLIST: z.string().optional(),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  SOURCE_FIREBASE_STORAGE_BUCKET: z.string().default("global-americas.appspot.com"),
});

const parsed = envSchema.parse(process.env);

export const env = {
  ...parsed,
  ADMIN_EMAIL_ALLOWLIST: parsed.ADMIN_EMAIL_ALLOWLIST
    ? parsed.ADMIN_EMAIL_ALLOWLIST.split(",").map((value) => value.trim().toLowerCase())
    : [],
  FIREBASE_PRIVATE_KEY: parsed.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
};
